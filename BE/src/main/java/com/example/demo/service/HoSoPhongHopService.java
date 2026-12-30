package com.example.demo.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.CuocHopDangDienRaResponse;
import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.HoSoPhongHopResponses.TaiLieu;
import com.example.demo.dto.response.HoSoPhongHopResponses.VanBan;
import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses.TepTaiLieu;
import com.example.demo.dto.response.TaiLieuBienBanResponse;
import com.example.demo.dto.response.TaiLieuKeHoachResponses;
import com.example.demo.dto.response.TaiLieuKetLuanResponse;
import com.example.demo.dto.response.TaiLieuKetLuanResponses;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.TaiLieuCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Tra cứu và tải tệp trong hồ sơ theo quyền của người tham gia phòng họp. */
@Service
@RequiredArgsConstructor
public class HoSoPhongHopService {
    private static final String LOAI_TAI_LIEU_CHIA_SE = "TAI_LIEU_TRONG_CUOC_HOP";
    private static final Path THU_MUC_CHIA_SE = Path.of("uploads", "tai-lieu-trong-cuoc-hop");

    private final QuyenPhanPhoiService quyenPhanPhoi;
    private final ThanhVienCuocHopService thanhVienCuocHopService;
    private final CuocHopRepository cuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final TaiLieuCuocHopRepository taiLieuRepository;
    private final TaiLieuKeHoachService taiLieuKeHoachService;
    private final NghiQuyetService nghiQuyetService;
    private final BienBanCuocHopRepository bienBanRepository;
    private final KetLuanCuocHopRepository ketLuanRepository;
    private final TaiLieuBienBanService taiLieuBienBanService;
    private final TaiLieuKetLuanService taiLieuKetLuanService;
    private final LuuTaiLieuCuocHopService luuTaiLieuService;
    private final CapNhatHoSoRealtime realtime;

    @Transactional(readOnly = true)
    public HoSo xem(Integer cuocHopId, Integer nguoiDungId) {
        CuocHopDangDienRaResponse phongHop = thanhVienCuocHopService.layPhongHop(cuocHopId, nguoiDungId);
        boolean dieuHanh = phongHop.laChuTri() || phongHop.laThuKyToChuc()
                || thanhVienCuocHopService.quanLyHoSo(cuocHopId, nguoiDungId);
        List<TaiLieu> keHoach = layTaiLieuKeHoach(cuocHopId);
        List<TaiLieu> chiaSe = layTaiLieuChiaSe(cuocHopId);
        return new HoSo(
                phongHop.noiDungDuKien(),
                keHoach,
                nghiQuyetService.xem(cuocHopId, nguoiDungId),
                chiaSe,
                xemBienBan(cuocHopId, nguoiDungId, dieuHanh),
                xemKetLuan(cuocHopId, nguoiDungId, dieuHanh),
                coTheTaiLen(phongHop), dieuHanh);
    }

    @Transactional
    public Integer taiLen(
            Integer cuocHopId,
            Integer nguoiDungId,
            MultipartFile file,
            String ghiChu) {
        String moTa = ghiChu == null ? null : ghiChu.strip();
        if (moTa != null && moTa.length() > 500) {
            throw loi(HttpStatus.BAD_REQUEST, "Ghi chú tài liệu tối đa 500 ký tự");
        }
        NguoiDung nguoiDung = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        CuocHopDangDienRaResponse phongHop = thanhVienCuocHopService.layPhongHop(cuocHopId, nguoiDungId);
        if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Chỉ tải tài liệu khi cuộc họp đang diễn ra");
        }
        if (!coTheTaiLen(phongHop)) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn cần có mặt và chưa rời cuộc họp để tải tài liệu");
        }
        kiemTraPdf(file);
        Integer taiLieuId = luuTaiLieuService
                .luuTaiLieu(cuocHop, nguoiDung, file, LOAI_TAI_LIEU_CHIA_SE, THU_MUC_CHIA_SE);
        if (moTa != null && !moTa.isBlank()) {
            taiLieuRepository.findById(taiLieuId)
                    .orElseThrow(
                            () -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy tài liệu vừa tải lên"))
                    .setMoTa(moTa);
        }
        realtime.baoCuocHop(cuocHop, nguoiDungId);
        return taiLieuId;
    }

    @Transactional(readOnly = true)
    public TepTaiLieu docTep(
            Integer cuocHopId,
            Integer nguoiDungId,
            String nhom,
            Integer taiLieuId) {
        CuocHopDangDienRaResponse phongHop = thanhVienCuocHopService.layPhongHop(cuocHopId, nguoiDungId);
        boolean dieuHanh = phongHop.laChuTri() || phongHop.laThuKyToChuc()
                || thanhVienCuocHopService.quanLyHoSo(cuocHopId, nguoiDungId);
        return switch (nhom) {
            case "ke-hoach" -> {
                TaiLieuKeHoachResponses.TepTaiXuong tep =
                        taiLieuKeHoachService.docTepDaDuyetCuaPhongHop(cuocHopId, taiLieuId);
                yield new TepTaiLieu(tep.tenFile(), tep.noiDung());
            }
            case "chia-se" ->
                    luuTaiLieuService.docTep(timTepChiaSe(taiLieuId, cuocHopId), THU_MUC_CHIA_SE);
            case "bien-ban" -> {
                kiemTraDuocDoc(xemBienBan(cuocHopId, nguoiDungId, dieuHanh));
                yield taiLieuBienBanService.taiXuong(cuocHopId, taiLieuId, nguoiDungId);
            }
            case "ket-luan" -> {
                kiemTraDuocDoc(xemKetLuan(cuocHopId, nguoiDungId, dieuHanh));
                TaiLieuKetLuanResponses.TepKetLuanTaiXuong tep =
                        taiLieuKetLuanService.taiXuongTaiLieuKetLuan(
                                cuocHopId, taiLieuId, nguoiDungId);
                yield new TepTaiLieu(tep.tenFile(), tep.noiDung());
            }
            default -> throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy nhóm tài liệu");
        };
    }

    private VanBan xemBienBan(Integer cuocHopId, Integer nguoiDungId, boolean dieuHanh) {
        BienBanCuocHop bienBanCuocHop =
                bienBanRepository.findByCuocHop_CuocHopId(cuocHopId).orElse(null);
        if (bienBanCuocHop == null) {
            return null;
        }
        if (!dieuHanh && (!"DA_PHAT_HANH".equals(bienBanCuocHop.getTrangThai())
                || !thanhVienCuocHopService.duocXemVanBanNoiBo(
                        bienBanCuocHop.getCuocHop(), nguoiDungId, bienBanCuocHop.getLichSuSauPhatHanh()))) {
            return new VanBan(null, null, bienBanCuocHop.getTrangThai(), false, List.of(), null);
        }
        List<TaiLieu> tep = layTepBienBan(cuocHopId, nguoiDungId);
        LichSuVanBanPhatHanh.HieuLuc hl =
                "DA_PHAT_HANH".equals(bienBanCuocHop.getTrangThai())
                        ? LichSuVanBanPhatHanh.xem(
                                bienBanCuocHop.getTieuDe(),
                                bienBanCuocHop.getNoiDungChinhThuc(),
                                bienBanCuocHop.getLichSuSauPhatHanh())
                        : null;
        return new VanBan(
                hl == null ? bienBanCuocHop.getTieuDe() : hl.tieuDe(),
                hl == null ? bienBanCuocHop.getNoiDungChinhThuc() : hl.noiDung(),
                bienBanCuocHop.getTrangThai(),
                true,
                tep,
                dieuHanh ? hl : quyenPhanPhoi.banChoThanhVien(
                        cuocHopId, "bien-ban", hl, nguoiDungId));
    }

    private VanBan xemKetLuan(Integer cuocHopId, Integer nguoiDungId, boolean dieuHanh) {
        KetLuanCuocHop ketLuanCuocHop =
                ketLuanRepository.findByCuocHop_CuocHopId(cuocHopId).orElse(null);
        if (ketLuanCuocHop == null) {
            return null;
        }
        if (!dieuHanh && (!"DA_PHAT_HANH".equals(ketLuanCuocHop.getTrangThai())
                || !thanhVienCuocHopService.duocXemVanBanNoiBo(
                        ketLuanCuocHop.getCuocHop(), nguoiDungId, ketLuanCuocHop.getLichSuSauPhatHanh()))) {
            return new VanBan(null, null, ketLuanCuocHop.getTrangThai(), false, List.of(), null);
        }
        List<TaiLieu> tep = layTepKetLuan(cuocHopId, nguoiDungId);
        LichSuVanBanPhatHanh.HieuLuc hl;
        if ("DA_PHAT_HANH".equals(ketLuanCuocHop.getTrangThai())) {
            hl =
                    LichSuVanBanPhatHanh.xem(
                            ketLuanCuocHop.getTieuDe(),
                            ketLuanCuocHop.getNoiDung(),
                            ketLuanCuocHop.getLichSuSauPhatHanh());
        } else {
            hl = null;
        }
        return new VanBan(
                hl == null ? ketLuanCuocHop.getTieuDe() : hl.tieuDe(),
                hl == null ? ketLuanCuocHop.getNoiDung() : hl.noiDung(),
                ketLuanCuocHop.getTrangThai(),
                true,
                tep,
                dieuHanh ? hl : quyenPhanPhoi.banChoThanhVien(
                        cuocHopId, "ket-luan", hl, nguoiDungId));
    }

    private void kiemTraDuocDoc(VanBan vanBan) {
        if (vanBan == null || !vanBan.coTheXem()) {
            throw loi(HttpStatus.NOT_FOUND, "Chưa có văn bản được chia sẻ trong phòng họp");
        }
    }

    private boolean coTheTaiLen(CuocHopDangDienRaResponse phongHop) {
        return "DANG_DIEN_RA".equals(phongHop.trangThai())
                && (phongHop.laChuTri()
                        || phongHop.laThuKyToChuc()
                        || ("CO_MAT".equals(phongHop.trangThaiThamDu())
                                && phongHop.thoiGianRoiCuocHop() == null));
    }

    private TaiLieu taiLieu(Integer cuocHopId, String nhom, TaiLieuCuocHop taiLieuCuocHop) {
        return new TaiLieu(
                taiLieuCuocHop.getTaiLieuId(),
                taiLieuCuocHop.getTenTaiLieu(),
                taiLieuCuocHop.getDinhDangFile(),
                taiLieuCuocHop.getDungLuongByte(),
                taiLieuCuocHop.getNguoiTaiLen().getHoTen(),
                taiLieuCuocHop.getNgayTaiLen(),
                duongDan(cuocHopId, nhom, taiLieuCuocHop.getTaiLieuId()),
                LOAI_TAI_LIEU_CHIA_SE.equals(taiLieuCuocHop.getLoaiTaiLieu()) ? taiLieuCuocHop.getMoTa() : null);
    }

    private TaiLieu taiLieuVanBan(
            Integer cuocHopId,
            String nhom,
            Integer id,
            String ten,
            String dinhDang,
            Long byteTep) {
        return new TaiLieu(
                id,
                ten,
                dinhDang,
                byteTep,
                null,
                null,
                duongDan(cuocHopId, nhom, id),
                null);
    }

    private String duongDan(Integer cuocHopId, String nhom, Integer id) {
        return "/api/cuoc-hop/" + cuocHopId + "/ho-so-phong-hop/" + nhom + "/tep/" + id;
    }

    private void kiemTraPdf(MultipartFile file) {
        if (file == null
                || file.getOriginalFilename() == null
                || !file.getOriginalFilename().toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            return;
        }
        try (InputStream stream = file.getInputStream()) {
            if (!"%PDF-".equals(new String(stream.readNBytes(5), StandardCharsets.US_ASCII))) {
                throw loi(HttpStatus.BAD_REQUEST, "Tệp xem trước phải là PDF hợp lệ");
            }
        } catch (IOException ex) {
            throw loi(HttpStatus.BAD_REQUEST, "Không thể đọc tệp PDF");
        }
    }

    private ResponseStatusException loi(HttpStatus status, String thongBao) {
        return new ResponseStatusException(status, thongBao);
    }

    private List<TaiLieu> layTaiLieuKeHoach(Integer cuocHopId) {
        List<TaiLieu> ketQua = new ArrayList<>();
        for (TaiLieuCuocHop taiLieu : taiLieuKeHoachService.taiLieuDaDuyetCuaPhongHop(cuocHopId)) {
            TaiLieu mucTaiLieu = taiLieu(cuocHopId, "ke-hoach", taiLieu);
            ketQua.add(mucTaiLieu);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<TaiLieu> layTaiLieuChiaSe(Integer cuocHopId) {
        List<TaiLieuCuocHop> daSapXep = new ArrayList<>();
        for (TaiLieuCuocHop taiLieu :
                taiLieuRepository.findByCuocHop_CuocHopIdAndLoaiTaiLieuOrderByTaiLieuIdAsc(
                        cuocHopId, LOAI_TAI_LIEU_CHIA_SE)) {
            daSapXep.add(taiLieu);
        }
        daSapXep.sort(Comparator.comparing(TaiLieuCuocHop::getTaiLieuId).reversed());
        List<TaiLieu> ketQua = new ArrayList<>();
        for (TaiLieuCuocHop taiLieu : daSapXep) {
            TaiLieu mucTaiLieu = taiLieu(cuocHopId, "chia-se", taiLieu);
            ketQua.add(mucTaiLieu);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private TaiLieuCuocHop timTepChiaSe(Integer taiLieuId, Integer cuocHopId) {
        TaiLieuCuocHop taiLieu = taiLieuRepository.findById(taiLieuId).orElse(null);
        if (taiLieu == null
                || !LOAI_TAI_LIEU_CHIA_SE.equals(taiLieu.getLoaiTaiLieu())
                || !cuocHopId.equals(taiLieu.getCuocHop().getCuocHopId())) {
            throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy tệp chia sẻ của cuộc họp");
        }
        return taiLieu;
    }

    private List<TaiLieu> layTepBienBan(Integer cuocHopId, Integer nguoiDungId) {
        List<TaiLieu> ketQua = new ArrayList<>();
        for (TaiLieuBienBanResponse taiLieuBienBanResponse :
                taiLieuBienBanService.layDanhSach(cuocHopId, nguoiDungId)) {
            TaiLieu taiLieu =
                    taiLieuVanBan(
                            cuocHopId,
                            "bien-ban",
                            taiLieuBienBanResponse.taiLieuId(),
                            taiLieuBienBanResponse.tenFileGoc(),
                            taiLieuBienBanResponse.dinhDangFile(),
                            taiLieuBienBanResponse.dungLuongByte());
            ketQua.add(taiLieu);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<TaiLieu> layTepKetLuan(Integer cuocHopId, Integer nguoiDungId) {
        List<TaiLieu> ketQua = new ArrayList<>();
        for (TaiLieuKetLuanResponse taiLieuKetLuanResponse :
                taiLieuKetLuanService.layDanhSachTaiLieuKetLuan(cuocHopId, nguoiDungId)) {
            TaiLieu taiLieu =
                    taiLieuVanBan(
                            cuocHopId,
                            "ket-luan",
                            taiLieuKetLuanResponse.taiLieuId(),
                            taiLieuKetLuanResponse.tenFileGoc(),
                            taiLieuKetLuanResponse.dinhDangFile(),
                            taiLieuKetLuanResponse.dungLuongByte());
            ketQua.add(taiLieu);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
