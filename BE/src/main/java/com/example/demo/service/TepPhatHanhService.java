package com.example.demo.service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.function.Consumer;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.TepPhatHanhResponses.DanhSach;
import com.example.demo.dto.response.TepPhatHanhResponses.Tep;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.*;

import lombok.RequiredArgsConstructor;

/** Xác định bản PDF hiện hành và kiểm tra phiên bản khi chia sẻ tệp cho khách. */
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

    private Ban doc(int hopId, String loai, int nguoiDungId, boolean ghi) {
        NguoiDung nguoi = taiKhoan.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop hop = (ghi ? hops.findByIdForUpdate(hopId) : hops.findById(hopId))
                .orElseThrow(TepPhatHanhService::khongTimThay);
        if (!hops
                .coQuyenDocVanBanDaPhatHanh(hopId,
                        nguoiDungId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                        TrangThai.DA_DUYET)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền đọc văn bản");
        }
        Ban ban = banDaPhatHanh(hop, loai, nguoi);
        if (!quanLy(ban, nguoiDungId) && !phanCong.duocXemVanBanNoiBo(hop, nguoiDungId, ban.lichSu())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền xem phiên bản này");
        }
        return ban;
    }

    private boolean quanLy(Ban ban, int id) {
        return ThaoTacCuocHop.laNguoiChuTri(ban.hop(), id) || phanCong.laThuKyDuocBanGiaoHoSo(ban.hop(), id);
    }

    private Ban banDaPhatHanh(CuocHop cuocHop, String loai, NguoiDung nguoi) {
        int hopId = cuocHop.getCuocHopId();
        return switch (loai) {
            case "bien-ban" -> layBienBanDaPhatHanh(hopId, cuocHop, loai, nguoi);
            case "ket-luan" -> layKetLuanDaPhatHanh(hopId, cuocHop, loai, nguoi);
            default -> throw khongTimThay();
        };
    }

    // Chỉ gọi sau khi kiểm tra quyền chia sẻ hoặc quyền tải theo lời mời.
    int banPdfHienHanh(CuocHop cuocHop, String loai, Integer nguoiChiaSe) {
        if (nguoiChiaSe != null
                && !hops
                        .coQuyenDocVanBanDaPhatHanh(cuocHop.getCuocHopId(),
                                nguoiChiaSe,
                                LoaiYeuCau.KE_HOACH_CUOC_HOP,
                                TrangThai.DA_DUYET)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền đọc văn bản");
        }
        Ban ban = banDaPhatHanh(cuocHop, loai, null);
        int v = ban.hl().phienBan();
        if (nguoiChiaSe != null && !quanLy(ban, nguoiChiaSe)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền chia sẻ");
        }
        if (!"HIEN_HANH".equals(ban.hl().trangThai()) || !daCoPdf(ban, v)) {
            throw khongTimThay();
        }
        return v;
    }

    /** Kiểm tra lại bản PDF của văn bản trước khi trả tệp cho khách. */
    byte[] taiChoKhach(CuocHop cuocHop, String loai, int v) {
        if (banPdfHienHanh(cuocHop, loai, null) != v) {
            throw khongTimThay();
        }
        LichSuVanBanPhatHanh.PdfChinhThuc pdf =
                timPdfTheoPhienBan(banDaPhatHanh(cuocHop, loai, null), v);
        return kho.tai(cuocHop.getCuocHopId(), loai, pdf.tep()).noiDung();
    }

    private static ResponseStatusException khongTimThay() {
        return new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Không tìm thấy văn bản hoặc tệp đã phát hành");
    }

    private boolean duocGhi(Ban ban, int nguoiDungId) {
        return ThaoTacCuocHop.laNguoiChuTri(ban.hop(), nguoiDungId)
                || ("bien-ban".equals(ban.loai())
                        && phanCong.laThuKyDuocBanGiaoHoSo(ban.hop(), nguoiDungId));
    }

    @Transactional(readOnly = true)
    public DanhSach danhSach(int hopId, String loai, int nd) {
        Ban ban = doc(hopId, loai, nd, false);
        List<Tep> ds = new ArrayList<>(layDanhSachPdf(ban));
        int v = ban.hl().phienBan();
        if (!quanLy(ban, nd)) ds.removeIf(tep -> tep.phienBan() != v);
        return new DanhSach(
                v,
                "HIEN_HANH".equals(ban.hl().trangThai())
                        && chuaCoTepPhienBan(ds, v)
                        && duocGhi(ban, nd),
                ds,
                true);
    }

    @Transactional(readOnly = true)
    public byte[] tai(int hopId, String loai, int nd, int v) {
        Ban ban = doc(hopId, loai, nd, false);
        if (v != ban.hl().phienBan() && !quanLy(ban, nd)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền tải phiên bản cũ");
        }
        LichSuVanBanPhatHanh.PdfChinhThuc pdf = timPdfTheoPhienBan(ban, v);
        return kho.tai(hopId, loai, pdf.tep()).noiDung();
    }

    @Transactional(rollbackFor = IOException.class)
    public void luu(int hopId, String loai, int nd, int v, MultipartFile tep) throws IOException {
        Ban ban = doc(hopId, loai, nd, true);
        if (!duocGhi(ban, nd)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền tải lên");
        }
        if (v != ban.hl().phienBan() || !"HIEN_HANH".equals(ban.hl().trangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phiên bản đã thay đổi hoặc bị thu hồi");
        }
        if (daCoPdf(ban, v)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phiên bản đã có PDF chính thức");
        }
        kiemTraPdf(tep);
        LichSuVanBanPhatHanh.Tep meta = kho.luu(ban.hop(), ban.nguoi(), loai, tep);
        LichSuVanBanPhatHanh.PdfChinhThuc pdf = new LichSuVanBanPhatHanh.PdfChinhThuc(
                meta,
                ban.nguoi().getHoTen(),
                LocalDateTime.now().toString());
        ban.capNhatLichSu()
                .accept(LichSuVanBanPhatHanh
                                .ganPdfChinhThuc(ban.lichSu(),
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
        String ten = tep.getOriginalFilename();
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
        byte[] data = tep.getBytes();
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

    private Ban layBienBanDaPhatHanh(int hopId, CuocHop cuocHop, String loai, NguoiDung nguoi) {
        BienBanCuocHop bienBanCuocHop = bienBan.findByCuocHop_CuocHopId(hopId).orElse(null);
        if (bienBanCuocHop == null || !"DA_PHAT_HANH".equals(bienBanCuocHop.getTrangThai())) {
            throw TepPhatHanhService.khongTimThay();
        }
        return new Ban(
                cuocHop,
                loai,
                nguoi,
                bienBanCuocHop.getLichSuSauPhatHanh(),
                bienBanCuocHop.getNgayPhatHanh(),
                LichSuVanBanPhatHanh.xem(
                        bienBanCuocHop.getTieuDe(),
                        bienBanCuocHop.getNoiDungChinhThuc(),
                        bienBanCuocHop.getLichSuSauPhatHanh()),
                bienBanCuocHop::setLichSuSauPhatHanh);
    }

    private Ban layKetLuanDaPhatHanh(int hopId, CuocHop cuocHop, String loai, NguoiDung nguoi) {
        KetLuanCuocHop ketLuanCuocHop = ketLuan.findByCuocHop_CuocHopId(hopId).orElse(null);
        if (ketLuanCuocHop == null || !"DA_PHAT_HANH".equals(ketLuanCuocHop.getTrangThai())) {
            throw TepPhatHanhService.khongTimThay();
        }
        return new Ban(
                cuocHop,
                loai,
                nguoi,
                ketLuanCuocHop.getLichSuSauPhatHanh(),
                ketLuanCuocHop.getNgayPhatHanh(),
                LichSuVanBanPhatHanh.xem(
                        ketLuanCuocHop.getTieuDe(),
                        ketLuanCuocHop.getNoiDung(),
                        ketLuanCuocHop.getLichSuSauPhatHanh()),
                ketLuanCuocHop::setLichSuSauPhatHanh);
    }

    private List<Tep> layDanhSachPdf(Ban ban) {
        List<Tep> daSapXep = new ArrayList<>();
        for (LichSuVanBanPhatHanh.Lan lan : ban.hl().lichSu()) {
            if (lan.pdfChinhThuc() == null) {
                continue;
            }
            LichSuVanBanPhatHanh.PdfChinhThuc pdf = lan.pdfChinhThuc();
            Tep tep =
                    new Tep(
                            lan.phienBan(),
                            pdf.tep().tenTep(),
                            pdf.tep().sha256(),
                            pdf.nguoiTai(),
                            LocalDateTime.parse(pdf.ngayTai()));
            daSapXep.add(tep);
        }
        daSapXep.sort(Comparator.comparingInt(Tep::phienBan).reversed());
        return Collections.unmodifiableList(daSapXep);
    }

    private boolean chuaCoTepPhienBan(List<Tep> ds, int v) {
        for (Tep tep : ds) {
            if (tep.phienBan() == v) {
                return false;
            }
        }
        return true;
    }

    private LichSuVanBanPhatHanh.PdfChinhThuc timPdfTheoPhienBan(Ban ban, int v) {
        for (LichSuVanBanPhatHanh.Lan lan : ban.hl().lichSu()) {
            if (lan.phienBan() != v || lan.pdfChinhThuc() == null) {
                continue;
            }
            return lan.pdfChinhThuc();
        }
        throw TepPhatHanhService.khongTimThay();
    }

    private boolean daCoPdf(Ban ban, int v) {
        for (LichSuVanBanPhatHanh.Lan lan : ban.hl().lichSu()) {
            if (lan.phienBan() == v && lan.pdfChinhThuc() != null) {
                return true;
            }
        }
        return false;
    }
}
