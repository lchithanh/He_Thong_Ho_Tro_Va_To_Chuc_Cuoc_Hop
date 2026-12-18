package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.BadSqlGrammarException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class TepPhatHanhService {
    private final JdbcClient jdbc;
    private final CuocHopRepository hops;
    private final BienBanCuocHopRepository bienBan;
    private final KetLuanCuocHopRepository ketLuan;
    private final NguoiDungHienTaiService taiKhoan;
    private final PhanCongXuLyKeHoachService phanCong;
    private final CapNhatHoSoRealtime realtime;

    public record Tep(int phienBan, String tenTep, String sha256, String nguoiTai, LocalDateTime ngayTai) {}
    public record DanhSach(int phienBan, boolean duocTaiLen, List<Tep> tep, boolean khoDaCauHinh) {}
    private record Ban(CuocHop hop, String loai, int id, LichSuVanBanPhatHanh.HieuLuc hl) {}
    private static final String DIEU_KIEN = " WHERE t.cuoc_hop_id=? AND t.loai=? AND t.van_ban_id=?";

    private Ban doc(int hopId, String loai, int nd, boolean ghi) {
        taiKhoan.layTaiKhoanHoatDong(nd);
        var hop = (ghi ? hops.findByIdForUpdate(hopId) : hops.findById(hopId))
                .orElseThrow(TepPhatHanhService::khongTimThay);
        if (!hops.coQuyenDocVanBanDaPhatHanh(hopId, nd, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền đọc văn bản");
        return switch (loai) {
            case "bien-ban" -> bienBan.findByCuocHop_CuocHopId(hopId)
                    .filter(b -> "DA_PHAT_HANH".equals(b.getTrangThai()))
                    .map(b -> new Ban(hop, loai, b.getBienBanId(), LichSuVanBanPhatHanh.xem(
                            b.getTieuDe(), b.getNoiDungChinhThuc(), b.getLichSuSauPhatHanh())))
                    .orElseThrow(TepPhatHanhService::khongTimThay);
            case "ket-luan" -> ketLuan.findByCuocHop_CuocHopId(hopId)
                    .filter(k -> "DA_PHAT_HANH".equals(k.getTrangThai()))
                    .map(k -> new Ban(hop, loai, k.getKetLuanId(), LichSuVanBanPhatHanh.xem(
                            k.getTieuDe(), k.getNoiDung(), k.getLichSuSauPhatHanh())))
                    .orElseThrow(TepPhatHanhService::khongTimThay);
            default -> throw khongTimThay();
        };
    }

    private static ResponseStatusException khongTimThay() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy văn bản hoặc tệp đã phát hành");
    }

    private boolean duocGhi(Ban ban, int nd) {
        return ThaoTacCuocHop.laNguoiChuTri(ban.hop(), nd)
                || ("bien-ban".equals(ban.loai()) && phanCong.laThuKyDuocBanGiaoHoSo(ban.hop(), nd));
    }

    @Transactional(readOnly = true)
    public DanhSach danhSach(int hopId, String loai, int nd) {
        var ban = doc(hopId, loai, nd, false);
        List<Tep> ds;
        try {
            ds = jdbc.sql("""
                    SELECT t.phien_ban, t.ten_tep, t.sha256, n.ho_ten, t.ngay_tai
                    FROM tep_van_ban_phat_hanh t JOIN nguoi_dung n ON n.nguoi_dung_id=t.nguoi_tai_id
                    """ + DIEU_KIEN + " ORDER BY t.phien_ban DESC").params(hopId, loai, ban.id())
                    .query((rs, i) -> new Tep(rs.getInt(1), rs.getString(2), rs.getString(3),
                            rs.getString(4), rs.getTimestamp(5).toLocalDateTime())).list();
        } catch (BadSqlGrammarException error) {
            var sql = error.getSQLException();
            // Kho PDF là tùy chọn; chỉ trường hợp thiếu đúng bảng này là trạng thái chưa cấu hình.
            if (sql != null && ("42S02".equals(sql.getSQLState()) || sql.getErrorCode() == 1146)
                    && sql.getMessage() != null
                    && sql.getMessage().toLowerCase(Locale.ROOT).contains("tep_van_ban_phat_hanh"))
                return new DanhSach(ban.hl().phienBan(), false, List.of(), false);
            throw error;
        }
        int v = ban.hl().phienBan();
        return new DanhSach(v, "HIEN_HANH".equals(ban.hl().trangThai())
                && ds.stream().noneMatch(t -> t.phienBan() == v) && duocGhi(ban, nd), ds, true);
    }

    @Transactional(readOnly = true)
    public byte[] tai(int hopId, String loai, int nd, int v) {
        var ban = doc(hopId, loai, nd, false);
        return jdbc.sql("SELECT t.noi_dung FROM tep_van_ban_phat_hanh t" + DIEU_KIEN + " AND t.phien_ban=?")
                .params(hopId, loai, ban.id(), v).query((rs, i) -> rs.getBytes(1))
                .optional().orElseThrow(TepPhatHanhService::khongTimThay);
    }

    @Transactional
    public void luu(int hopId, String loai, int nd, int v, MultipartFile tep) throws IOException {
        var ban = doc(hopId, loai, nd, true);
        if (!duocGhi(ban, nd)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền tải lên");
        if (v != ban.hl().phienBan() || !"HIEN_HANH".equals(ban.hl().trangThai()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phiên bản đã thay đổi hoặc bị thu hồi");
        if (jdbc.sql("SELECT COUNT(*) FROM tep_van_ban_phat_hanh t" + DIEU_KIEN + " AND t.phien_ban=?")
                .params(hopId, loai, ban.id(), v).query(Long.class).single() > 0)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phiên bản đã có PDF chính thức");
        var data = kiemTraPdf(tep);
        String hash;
        try {
            hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data));
        } catch (NoSuchAlgorithmException ex) { throw new IllegalStateException(ex); }
        jdbc.sql("""
                INSERT INTO tep_van_ban_phat_hanh
                (cuoc_hop_id, loai, van_ban_id, phien_ban, nguoi_tai_id, ten_tep, sha256, noi_dung)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """).params(hopId, loai, ban.id(), v, nd, tep.getOriginalFilename(), hash, data).update();
        realtime.baoCuocHop(ban.hop(), nd);
    }

    static byte[] kiemTraPdf(MultipartFile tep) throws IOException {
        var ten = tep.getOriginalFilename();
        if (ten == null || ten.length() > 180 || ten.contains("/") || ten.contains("\\")
                || ten.chars().anyMatch(Character::isISOControl) || !ten.toLowerCase(Locale.ROOT).endsWith(".pdf")
                || tep.isEmpty() || tep.getSize() > 10 * 1024 * 1024)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chọn PDF tối đa 10 MB, tên tối đa 180 ký tự");
        var data = tep.getBytes();
        int start = Math.max(0, data.length - 1024);
        if (data.length < 12 || !new String(data, 0, 5, StandardCharsets.US_ASCII).equals("%PDF-")
                || !new String(data, start, data.length - start, StandardCharsets.US_ASCII).stripTrailing().endsWith("%%EOF"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tệp không có định dạng PDF hợp lệ");
        return data;
    }
}
