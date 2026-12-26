package com.example.demo.service;

import com.example.demo.dto.response.TepPhatHanhResponses.DanhSach;
import com.example.demo.dto.response.TepPhatHanhResponses.Tep;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Comparator;
import java.util.function.Consumer;

@Service
@RequiredArgsConstructor
public class TepPhatHanhService {
    private final CuocHopRepository hops;
    private final BienBanCuocHopRepository bienBan;
    private final KetLuanCuocHopRepository ketLuan;
    private final NguoiDungHienTaiService taiKhoan;
    private final PhanCongXuLyKeHoachService phanCong;
    private final CapNhatHoSoRealtime realtime;
    private final TepDieuChinhVanBanService kho;

    private record Ban(
            CuocHop hop,
            String loai,
            NguoiDung nguoi,
            String lichSu,
            LocalDateTime ngayPhatHanh,
            LichSuVanBanPhatHanh.HieuLuc hl,
            Consumer<String> capNhatLichSu) {
    }

    private Ban doc(int hopId, String loai, int nd, boolean ghi) {
        var nguoi = taiKhoan.layTaiKhoanHoatDong(nd);
        var hop = (ghi ? hops.findByIdForUpdate(hopId) : hops.findById(hopId))
                .orElseThrow(TepPhatHanhService::khongTimThay);
        if (!hops
                .coQuyenDocVanBanDaPhatHanh(
                        hopId,
                        nd,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                        TrangThai.DA_DUYET)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền đọc văn bản");
        }
        return banDaPhatHanh(hop, loai, nguoi);
    }

    private Ban banDaPhatHanh(CuocHop hop, String loai, NguoiDung nguoi) {
        int hopId = hop.getCuocHopId();
        return switch (loai) {
        case "bien-ban" -> bienBan
                .findByCuocHop_CuocHopId(hopId)
                .filter(b -> "DA_PHAT_HANH".equals(b.getTrangThai()))
                .map(
                        b -> new Ban(
                                hop,
                                loai,
                                nguoi,
                                b.getLichSuSauPhatHanh(),
                                b.getNgayPhatHanh(),
                                LichSuVanBanPhatHanh
                                        .xem(
                                                b.getTieuDe(),
                                                b.getNoiDungChinhThuc(),
                                                b.getLichSuSauPhatHanh()),
                                b::setLichSuSauPhatHanh))
                .orElseThrow(TepPhatHanhService::khongTimThay);
        case "ket-luan" -> ketLuan
                .findByCuocHop_CuocHopId(hopId)
                .filter(k -> "DA_PHAT_HANH".equals(k.getTrangThai()))
                .map(
                        k -> new Ban(
                                hop,
                                loai,
                                nguoi,
                                k.getLichSuSauPhatHanh(),
                                k.getNgayPhatHanh(),
                                LichSuVanBanPhatHanh
                                        .xem(
                                                k.getTieuDe(),
                                                k.getNoiDung(),
                                                k.getLichSuSauPhatHanh()),
                                k::setLichSuSauPhatHanh))
                .orElseThrow(TepPhatHanhService::khongTimThay);
        default -> throw khongTimThay();
        };
    }

    // Chỉ gọi sau khi kiểm tra quyền chia sẻ hoặc quyền tải theo lời mời.
    int banPdfHienHanh(CuocHop hop, String loai, Integer nguoiChiaSe) {
        if (nguoiChiaSe != null
                && !hops
                        .coQuyenDocVanBanDaPhatHanh(
                                hop.getCuocHopId(),
                                nguoiChiaSe,
                                LoaiYeuCau.KE_HOACH_CUOC_HOP,
                                TrangThai.DA_DUYET)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền đọc văn bản");
        }
        var ban = banDaPhatHanh(hop, loai, null);
        int v = ban.hl().phienBan();
        if (nguoiChiaSe != null && !duocGhi(ban, nguoiChiaSe)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền chia sẻ");
        }
        if (!"HIEN_HANH".equals(ban.hl().trangThai())
                || ban
                        .hl()
                        .lichSu()
                        .stream()
                        .noneMatch(m -> m.phienBan() == v && m.pdfChinhThuc() != null)) {
            throw khongTimThay();
        }
        return v;
    }

    byte[] taiChoKhach(CuocHop hop, String loai, int v) {
        if (banPdfHienHanh(hop, loai, null) != v) {
            throw khongTimThay();
        }
        var pdf = banDaPhatHanh(hop, loai, null)
                .hl()
                .lichSu()
                .stream()
                .filter(m -> m.phienBan() == v && m.pdfChinhThuc() != null)
                .findFirst()
                .orElseThrow(TepPhatHanhService::khongTimThay)
                .pdfChinhThuc();
        return kho.tai(hop.getCuocHopId(), loai, pdf.tep()).noiDung();
    }

    private static ResponseStatusException khongTimThay() {
        return new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Không tìm thấy văn bản hoặc tệp đã phát hành");
    }

    private boolean duocGhi(Ban ban, int nd) {
        return ThaoTacCuocHop.laNguoiChuTri(ban.hop(), nd)
                || ("bien-ban".equals(ban.loai())
                        && phanCong.laThuKyDuocBanGiaoHoSo(ban.hop(), nd));
    }

    @Transactional(readOnly = true)
    public DanhSach danhSach(int hopId, String loai, int nd) {
        var ban = doc(hopId, loai, nd, false);
        List<Tep> ds = ban
                .hl()
                .lichSu()
                .stream()
                .filter(m -> m.pdfChinhThuc() != null)
                .map(m -> {
                    var pdf = m.pdfChinhThuc();
                    return new Tep(
                            m.phienBan(),
                            pdf.tep().tenTep(),
                            pdf.tep().sha256(),
                            pdf.nguoiTai(),
                            LocalDateTime.parse(pdf.ngayTai()));
                })
                .sorted(Comparator.comparingInt(Tep::phienBan).reversed())
                .toList();
        int v = ban.hl().phienBan();
        return new DanhSach(
                v,
                "HIEN_HANH".equals(ban.hl().trangThai())
                        && ds.stream().noneMatch(t -> t.phienBan() == v)
                        && duocGhi(ban, nd),
                ds,
                true);
    }

    @Transactional(readOnly = true)
    public byte[] tai(int hopId, String loai, int nd, int v) {
        var ban = doc(hopId, loai, nd, false);
        var pdf = ban
                .hl()
                .lichSu()
                .stream()
                .filter(m -> m.phienBan() == v && m.pdfChinhThuc() != null)
                .map(LichSuVanBanPhatHanh.Lan::pdfChinhThuc)
                .findFirst()
                .orElseThrow(TepPhatHanhService::khongTimThay);
        return kho.tai(hopId, loai, pdf.tep()).noiDung();
    }

    @Transactional(rollbackFor = IOException.class)
    public void luu(int hopId, String loai, int nd, int v, MultipartFile tep) throws IOException {
        var ban = doc(hopId, loai, nd, true);
        if (!duocGhi(ban, nd)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền tải lên");
        }
        if (v != ban.hl().phienBan() || !"HIEN_HANH".equals(ban.hl().trangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phiên bản đã thay đổi hoặc bị thu hồi");
        }
        if (ban.hl().lichSu().stream().anyMatch(m -> m.phienBan() == v && m.pdfChinhThuc() != null)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phiên bản đã có PDF chính thức");
        }
        kiemTraPdf(tep);
        var meta = kho.luu(ban.hop(), ban.nguoi(), loai, tep);
        var pdf = new LichSuVanBanPhatHanh.PdfChinhThuc(
                meta,
                ban.nguoi().getHoTen(),
                LocalDateTime.now().toString());
        ban
                .capNhatLichSu()
                .accept(
                        LichSuVanBanPhatHanh
                                .ganPdfChinhThuc(
                                        ban.lichSu(),
                                        ban.hl().tieuDe(),
                                        ban.hl().noiDung(),
                                        ban.ngayPhatHanh(),
                                        v,
                                        pdf));
        realtime.baoCuocHop(ban.hop(), nd);
    }

    static byte[] kiemTraPdf(MultipartFile tep) throws IOException {
        if (tep == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn tệp PDF");
        }
        var ten = tep.getOriginalFilename();
        if (ten == null
                || ten.length() > 180
                || ten.contains("/")
                || ten.contains("\\")
                || ten.chars().anyMatch(Character::isISOControl)
                || !ten.toLowerCase(Locale.ROOT).endsWith(".pdf")
                || tep.isEmpty()
                || tep.getSize() > 10 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chọn PDF tối đa 10 MB, tên tối đa 180 ký tự");
        }
        var data = tep.getBytes();
        int start = Math.max(0, data.length - 1024);
        if (data.length < 12
                || !new String(data, 0, 5, StandardCharsets.US_ASCII).equals("%PDF-")
                || !new String(data, start, data.length - start, StandardCharsets.US_ASCII)
                        .stripTrailing()
                        .endsWith("%%EOF")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tệp không có định dạng PDF hợp lệ");
        }
        return data;
    }
}
