package com.example.demo.service;

import static org.springframework.http.HttpStatus.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Consumer;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

import com.example.demo.dto.request.VanBanSauPhatHanhRequests.Lenh;
import com.example.demo.dto.request.VanBanSauPhatHanhRequests.YeuCau;
import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses.TepTaiLieu;
import com.example.demo.dto.response.VanBanSauPhatHanhResponses.KetQua;
import com.example.demo.dto.response.VanBanSauPhatHanhResponses.Moc;
import com.example.demo.dto.response.VanBanSauPhatHanhResponses;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Xử lý yêu cầu đính chính, thay thế hoặc thu hồi theo phiên bản của văn bản đã phát hành. */
@Service
@RequiredArgsConstructor
public class DuyetSauPhatHanhService {
    private static final ObjectMapper JSON = new ObjectMapper();
    private final CuocHopRepository meetings;
    private final BienBanCuocHopRepository minutes;
    private final KetLuanCuocHopRepository conclusions;
    private final VanBanSauPhatHanhService vanBan;
    private final NguoiDungHienTaiService users;
    private final PhanCongXuLyKeHoachService phanCong;
    private final ThongBaoService thongBao;
    private final CapNhatHoSoRealtime realtime;
    private final TepDieuChinhVanBanService files;

    static boolean dangCho(String json) {
        return trangThaiCho(json) != null;
    }

    static String trangThaiCho(String json) {
        if (json == null || json.isBlank()) return null;
        Moc[] ds = JSON.readValue(json, Moc[].class);
        if (ds.length == 0) return null;
        String tt = ds[ds.length - 1].trangThai();
        return QuyTrinhSauPhatHanh.daXong(tt) ? null : tt;
    }

    private record HoSo(LichSuVanBanPhatHanh.HieuLuc hl, String json, Consumer<String> luu) {
        List<Moc> doc() {
            if (json == null || json.isBlank()) {
                return List.of();
            } else {
                return List.of(JSON.readValue(json, Moc[].class));
            }
        }
    }

    private HoSo mo(Integer id, String loai) {
        if ("bien-ban".equals(loai)) {
            BienBanCuocHop b = minutes
                    .findByCuocHop_CuocHopId(id)
                    .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
            daPhatHanh(b.getTrangThai());
            return new HoSo(
                    LichSuVanBanPhatHanh
                            .xem(b.getTieuDe(), b.getNoiDungChinhThuc(), b.getLichSuSauPhatHanh()),
                    b.getXuLySauPhatHanh(),
                    b::setXuLySauPhatHanh);
        }
        if ("ket-luan".equals(loai)) {
            KetLuanCuocHop k = conclusions
                    .findByCuocHop_CuocHopId(id)
                    .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
            daPhatHanh(k.getTrangThai());
            return new HoSo(
                    LichSuVanBanPhatHanh
                            .xem(k.getTieuDe(), k.getNoiDung(), k.getLichSuSauPhatHanh()),
                    k.getXuLySauPhatHanh(),
                    k::setXuLySauPhatHanh);
        }
        throw new ResponseStatusException(BAD_REQUEST, "Loại văn bản không hợp lệ");
    }

    private static void daPhatHanh(String state) {
        if (!"DA_PHAT_HANH".equals(state)) {
            throw new ResponseStatusException(CONFLICT, "Văn bản chưa phát hành");
        }
    }

    @Transactional(readOnly = true)
    public List<Moc> xem(Integer id, String loai, Integer user) {
        VanBanSauPhatHanhResponses.Quyen q = vanBan.quyen(id, user);
        if (!q.dieuChinh() && !q.deNghi()) {
            throw new ResponseStatusException(FORBIDDEN);
        }
        return mo(id, loai).doc();
    }

    @Transactional(readOnly = true)
    public TepTaiLieu tai(Integer id, String loai, Integer user, String ma) {
        Moc m = timMocTheoMa(id, loai, user, ma);
        return files.tai(id, loai, m.tep());
    }

    private static String batBuoc(String s, int max) {
        if (s == null || s.isBlank() || s.length() > max) {
            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Thiếu nội dung hoặc vượt giới hạn " + max + " ký tự");
        }
        return s.strip();
    }

    /** Đối chiếu phiên bản và mốc xử lý để ngăn hai người ghi đè quyết định của nhau. */
    @Transactional
    public KetQua gui(Integer id, String loai, Integer nguoiDungId, Lenh lenh, MultipartFile tep) {
        CuocHop hop = meetings
                .findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
        NguoiDung nguoi = users.layTaiKhoanHoatDong(nguoiDungId);
        boolean chuTri = ThaoTacCuocHop.laNguoiChuTri(hop, nguoiDungId);
        if (!chuTri && !phanCong.laThuKyDuocBanGiaoHoSo(hop, nguoiDungId)) {
            throw new ResponseStatusException(FORBIDDEN);
        }
        HoSo hoSo = mo(id, loai);
        ArrayList<Moc> lichSu = new ArrayList<>(hoSo.doc());
        Moc mocCuoi = lichSu.isEmpty() ? null : lichSu.getLast();
        // Cả phiên bản văn bản và mốc xử lý phải khớp với lúc người dùng mở hồ sơ.
        if (!Objects.equals(lenh.phienBan(), hoSo.hl().phienBan())
                || !Objects.equals(lenh.maMoc(), mocCuoi == null ? null : mocCuoi.maMoc())) {
            throw new ResponseStatusException(
                    CONFLICT,
                    "Hồ sơ đã thay đổi. Hãy tải lại trước khi xử lý.");
        }
        String trangThaiMoi;
        try {
            trangThaiMoi = QuyTrinhSauPhatHanh
                    .chuyen(mocCuoi == null ? null : mocCuoi.trangThai(), chuTri, lenh.hanhDong());
        } catch (IllegalStateException ex) {
            throw new ResponseStatusException(CONFLICT, ex.getMessage());
        }
        boolean taoYeuCauMoi = mocCuoi == null || QuyTrinhSauPhatHanh.daXong(mocCuoi.trangThai());
        String tacVu = taoYeuCauMoi ? batBuoc(lenh.thaoTac(), 30) : mocCuoi.thaoTac();
        if (!Set.of("THU_HOI", "DINH_CHINH", "THAY_THE").contains(tacVu)) {
            throw new ResponseStatusException(BAD_REQUEST, "Thao tác không hợp lệ");
        }
        if (!taoYeuCauMoi && (mocCuoi.phienBan() != hoSo.hl().phienBan() || !tacVu.equals(lenh.thaoTac()))) {
            throw new ResponseStatusException(
                    CONFLICT,
                    "Yêu cầu khác phiên bản hoặc loại điều chỉnh");
        }
        if ("DA_THU_HOI".equals(hoSo.hl().trangThai()) && !"THAY_THE".equals(tacVu)) {
            throw new ResponseStatusException(CONFLICT, "Văn bản đã thu hồi chỉ được thay thế");
        }
        boolean trinh = "TRINH".equals(lenh.hanhDong());
        if (tep != null && !trinh) {
            throw new ResponseStatusException(BAD_REQUEST, "Chỉ thư ký trình tệp");
        }
        String lyDo = taoYeuCauMoi || trinh ? batBuoc(lenh.lyDo(), 1000) : mocCuoi.lyDo();
        String ten = taoYeuCauMoi ? null : mocCuoi.tieuDe();
        String noiDung = taoYeuCauMoi ? null : mocCuoi.noiDung();
        LichSuVanBanPhatHanh.Tep meta = taoYeuCauMoi ? null : mocCuoi.tep();
        if (trinh) {
            if (!"THU_HOI".equals(tacVu)) {
                ten = batBuoc(lenh.tieuDe(), 255);
                noiDung = batBuoc(lenh.noiDung(), 200000);
            }
            meta = tep == null ? null : files.luu(hop, nguoi, loai, tep);
        }
        String yKien;
        if (Set.of("TRA_LAI", "TU_CHOI", "HUY").contains(lenh.hanhDong())) {
            yKien = batBuoc(lenh.lyDo(), 1000);
        } else {
            yKien = null;
        }
        LichSuVanBanPhatHanh.HieuLuc ketQua = null;
        // Kiểm tra lại người trình và tệp đã lưu trước khi đổi hiệu lực văn bản.
        if ("DA_DUYET".equals(trangThaiMoi)) {
            if (nguoiDungId.equals(mocCuoi.nguoiId()) || !phanCong.laThuKyDuocBanGiaoHoSo(hop, mocCuoi.nguoiId())) {
                throw new ResponseStatusException(CONFLICT, "Cần thư ký phụ trách trình lại");
            }
            if (meta != null) {
                files.tai(id, loai, meta);
            }
            ketQua = vanBan
                    .apDung(id,
                            loai,
                            nguoiDungId,
                            new YeuCau(tacVu, lyDo, ten, noiDung, lenh.phienBan()),
                            null,
                            meta);
        } else {
            bao(hop, nguoiDungId, chuTri, loai, trangThaiMoi, yKien == null ? lyDo : yKien);
            realtime.baoCuocHop(hop, nguoiDungId);
        }
        Moc moc = new Moc(
                UUID.randomUUID().toString(),
                trangThaiMoi,
                lenh.phienBan(),
                tacVu,
                lyDo,
                ten,
                noiDung,
                yKien,
                nguoiDungId,
                nguoi.getHoTen(),
                LocalDateTime.now().toString(),
                meta);
        lichSu.add(moc);
        hoSo.luu().accept(JSON.writeValueAsString(lichSu));
        return new KetQua(moc, ketQua);
    }

    private void bao(
            CuocHop cuocHop,
            Integer user,
            boolean chuTri,
            String loai,
            String state,
            String reason) {
        NguoiDung nhan = cuocHop.getNguoiChuTri();
        if (chuTri) {
            YeuCauPheDuyet lan = phanCong.layLanTrinhMoiNhat(cuocHop.getCuocHopId());
            nhan = lan != null && lan.getThuKyBanGiao() != null
                    ? lan.getThuKyBanGiao()
                    : phanCong.layThuKyBanDau(cuocHop.getCuocHopId());
            if (nhan == null || !phanCong.laThuKyDuocBanGiaoHoSo(cuocHop, nhan.getNguoiDungId())) {
                throw new ResponseStatusException(CONFLICT, "Chưa có thư ký phụ trách hồ sơ");
            }
        }
        if (nhan == null || user.equals(nhan.getNguoiDungId())) {
            throw new ResponseStatusException(CONFLICT, "Thiếu người nhận phù hợp");
        }
        users.layTaiKhoanHoatDong(nhan.getNguoiDungId());
        String title = switch (state) {
        case "CHO_TIEP_NHAN" -> "Chủ trì yêu cầu xử lý";
        case "DANG_XU_LY" -> "Thư ký đã tiếp nhận";
        case "CHO_DUYET" -> "Thư ký trình duyệt";
        case "CAN_SUA" -> "Chủ trì yêu cầu sửa lại";
        case "HUY" -> "Đã hủy yêu cầu";
        default -> "Chủ trì từ chối";
        };
        boolean bb = "bien-ban".equals(loai);
        thongBao.gui(cuocHop,
                        user,
                        bb ? "BIEN_BAN_DE_NGHI_DIEU_CHINH" : "KET_LUAN_DE_NGHI_DIEU_CHINH",
                        title + (bb ? " biên bản" : " kết luận"),
                        reason,
                        nhan);
    }

    private Moc timMocTheoMa(Integer id, String loai, Integer user, String ma) {
        for (Moc moc : xem(id, loai, user)) {
            if (!moc.maMoc().equals(ma) || moc.tep() == null) {
                continue;
            }
            return moc;
        }
        throw new ResponseStatusException(NOT_FOUND);
    }
}
