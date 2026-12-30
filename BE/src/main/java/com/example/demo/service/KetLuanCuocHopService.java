package com.example.demo.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.LuuKetLuanCuocHopRequest;
import com.example.demo.dto.response.KetLuanCuocHopResponse;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.LichSuPheDuyet;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.LichSuPheDuyetRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

import lombok.RequiredArgsConstructor;

/** Quản lý bản dự thảo kết luận và chuyển yêu cầu xử lý tới quy trình duyệt. */
@Service
@RequiredArgsConstructor
public class KetLuanCuocHopService {

    private final QuyenPhanPhoiService quyenPhanPhoi;
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final com.example.demo.repository.PhienBanKetLuanRepository phienBanKetLuanRepository;
    private final QuyenKetLuanService quyenKetLuanService;
    private final QuyTrinhKetLuanService quyTrinhKetLuanService;
    private final LichSuPheDuyetRepository lichSuPheDuyetRepository;
    private final CuocHopRepository cuocHopRepository;
    private final KetLuanCuocHopRepository ketLuanCuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;

    @Transactional
    public KetLuanCuocHopResponse taoKetLuanNhap(
            Integer cuocHopId,
            LuuKetLuanCuocHopRequest request,
            Integer nguoiDangNhapId) {

        if (nguoiDangNhapId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Bạn cần đăng nhập");
        }
        if (cuocHopId == null || cuocHopId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mã cuộc họp không hợp lệ");
        }
        kiemTraNoiDungKetLuan(request);

        Optional<CuocHop> cuocHopDaKhoa = cuocHopRepository.findByIdForUpdate(cuocHopId);
        NguoiDung nguoiSoan = nguoiDungHienTaiService
                .layTaiKhoanHoatDong(nguoiDangNhapId);
        CuocHop cuocHop = cuocHopDaKhoa
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));

        quyenKetLuanService.kiemTraThuKy(cuocHop, nguoiDangNhapId);
        if (!"DA_KET_THUC".equals(cuocHop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được tạo kết luận sau khi cuộc họp đã kết thúc");
        }
        if (ketLuanCuocHopRepository.existsByCuocHop_CuocHopId(cuocHopId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuộc họp đã có kết luận");
        }

        KetLuanCuocHop ketLuan = new KetLuanCuocHop();
        ketLuan.setCuocHop(cuocHop);
        ketLuan.setNguoiSoan(nguoiSoan);
        ketLuan.setTieuDe(request.tieuDe().strip());

        String noiDung = request.noiDung();
        ketLuan.setNoiDung(
                        noiDung == null || noiDung.isBlank() ? null : noiDung.strip());
        ketLuan.setTrangThai("NHAP");

        KetLuanCuocHop daLuu = ketLuanCuocHopRepository.save(ketLuan);

        luuPhienBan(daLuu, nguoiDangNhapId);
        capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDangNhapId);
        return toResponse(daLuu);
    }

    @Transactional
    public KetLuanCuocHopResponse capNhatKetLuanNhap(
            Integer cuocHopId,
            LuuKetLuanCuocHopRequest request,
            Integer nguoiDangNhapId) {
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        quyenKetLuanService.kiemTraThuKy(cuocHop, nguoiDangNhapId);
        KetLuanCuocHop ketLuan = ketLuanCuocHopRepository
                .findByCuocHop_CuocHopId(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cuộc họp chưa có kết luận"));
        if (!"DA_KET_THUC".equals(cuocHop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ sửa kết luận sau khi cuộc họp kết thúc");
        }
        if (!"NHAP".equals(ketLuan.getTrangThai())
                && !"BI_TRA_LAI".equals(ketLuan.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được sửa kết luận nháp hoặc bị trả lại");
        }
        kiemTraNoiDungKetLuan(request);
        if (Boolean.TRUE.equals(request.kiemTraBanGoc())
                && (!java.util.Objects.equals(request.tieuDeGoc(), ketLuan.getTieuDe())
                        || !java.util.Objects.equals(request.noiDungGoc(), ketLuan.getNoiDung()))) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Kết luận đã được cập nhật ở phiên khác. Hãy đối chiếu bản đang lưu trước khi sửa.");
        }
        // Lưu bản cũ nếu dữ liệu có trước migration chưa có lịch sử.
        if (phienBanKetLuanRepository.demPhienBan(ketLuan.getKetLuanId()) == 0) {
            luuPhienBan(ketLuan, ketLuan.getNguoiSoan().getNguoiDungId());
        }
        String tieuDeCu = ketLuan.getTieuDe();
        String noiDungCu = ketLuan.getNoiDung();
        ketLuan.setTieuDe(request.tieuDe().strip());
        ketLuan.setNoiDung(
                        request.noiDung() == null || request.noiDung().isBlank()
                                ? null
                                : request.noiDung().strip());
        if (!java.util.Objects.equals(tieuDeCu, ketLuan.getTieuDe())
                || !java.util.Objects.equals(noiDungCu, ketLuan.getNoiDung())) {
            luuPhienBan(ketLuan, nguoiDangNhapId);
        }
        capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDangNhapId);
        return toResponse(ketLuan);
    }

    private void luuPhienBan(KetLuanCuocHop ketLuanCuocHop, Integer nguoiDungId) {
        phienBanKetLuanRepository.luuPhienBan(ketLuanCuocHop.getKetLuanId(), nguoiDungId, ketLuanCuocHop.getTieuDe(), ketLuanCuocHop.getNoiDung());
    }

    @Transactional
    public Integer trinhDuyetKetLuan(Integer cuocHopId, String ghiChuTrinh, Integer nguoiTrinhId) {
        return quyTrinhKetLuanService.trinhDuyetKetLuan(cuocHopId, ghiChuTrinh, nguoiTrinhId);
    }

    @Transactional
    public Integer trinhDuyetKetLuan(
            Integer cuocHopId,
            String ghiChuTrinh,
            Integer nguoiTrinhId,
            boolean kiemTraBanGoc,
            String tieuDeGoc,
            String noiDungGoc) {
        return quyTrinhKetLuanService
                .trinhDuyetKetLuan(cuocHopId,
                        ghiChuTrinh,
                        nguoiTrinhId,
                        kiemTraBanGoc,
                        tieuDeGoc,
                        noiDungGoc);
    }

    @Transactional
    public void xuLyDuyetKetLuan(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer nguoiDuyetId,
            String thaoTac,
            String yKien) {
        quyTrinhKetLuanService.xuLyDuyetKetLuan(cuocHopId, yeuCauId, nguoiDuyetId, thaoTac, yKien);
    }

    @Transactional
    public KetLuanCuocHopResponse phatHanhKetLuan(Integer cuocHopId, Integer nguoiDangNhapId) {
        return toResponse(quyTrinhKetLuanService.phatHanhKetLuan(cuocHopId, nguoiDangNhapId));
    }

    boolean duocDocTepGoc(Integer cuocHopId, Integer id) {
        KetLuanCuocHop kl = timKetLuanDuocXem(cuocHopId, id);
        return quyenKetLuanService.quanLy(kl, id)
                || LichSuVanBanPhatHanh.xem(kl.getTieuDe(), kl.getNoiDung(), kl.getLichSuSauPhatHanh())
                        .phienBan() == 1;
    }

    KetLuanCuocHop timKetLuanDuocXem(
            Integer cuocHopId,
            Integer nguoiDangNhapId) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);

        if (cuocHopId == null || cuocHopId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mã cuộc họp không hợp lệ");
        }

        KetLuanCuocHop ketLuan = ketLuanCuocHopRepository
                .findByCuocHop_CuocHopId(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cuộc họp chưa có kết luận"));

        quyenKetLuanService.kiemTraQuyenXem(ketLuan, nguoiDangNhapId);

        return ketLuan;
    }

    @Transactional(readOnly = true)
    public List<KetLuanCuocHopResponse> layKetLuanChoToiPhatHanh(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);

        Map<Integer, KetLuanCuocHopResponse> ketLuanTheoId = new LinkedHashMap<>();
        // Giữ thứ tự trình duyệt và chỉ hiển thị mỗi kết luận một lần.
        themKetLuanChoDuyet(nguoiDungId, ketLuanTheoId);
        themKetLuanChoPhatHanh(nguoiDungId, ketLuanTheoId);
        return new ArrayList<>(ketLuanTheoId.values());
    }

    private void themKetLuanChoDuyet(Integer nguoiDungId, Map<Integer, KetLuanCuocHopResponse> ketLuanTheoId) {
        List<YeuCauPheDuyet> danhSachYeuCau = yeuCauPheDuyetRepository
                .findByCuocHop_NguoiChuTri_NguoiDungIdAndLoaiYeuCauAndTrangThaiOrderByThoiGianTrinhDesc(
                        nguoiDungId, LoaiYeuCau.KET_LUAN, TrangThai.CHO_DUYET);
        for (YeuCauPheDuyet yeuCau : danhSachYeuCau) {
            Integer cuocHopId = yeuCau.getCuocHop().getCuocHopId();
            KetLuanCuocHop ketLuan = ketLuanCuocHopRepository.findByCuocHop_CuocHopId(cuocHopId).orElse(null);
            if (ketLuan != null && "CHO_DUYET".equals(ketLuan.getTrangThai())) {
                ketLuanTheoId.put(ketLuan.getKetLuanId(), toResponse(ketLuan));
            }
        }
    }

    private void themKetLuanChoPhatHanh(Integer nguoiDungId, Map<Integer, KetLuanCuocHopResponse> ketLuanTheoId) {
        List<KetLuanCuocHop> daDuyet = ketLuanCuocHopRepository
                .findByCuocHop_NguoiChuTri_NguoiDungIdAndCuocHop_TrangThaiAndTrangThai(
                        nguoiDungId, "DA_KET_THUC", "DA_DUYET");
        for (KetLuanCuocHop ketLuan : daDuyet) {
            ketLuanTheoId.put(ketLuan.getKetLuanId(), toResponse(ketLuan));
        }
    }

    @Transactional(readOnly = true)
    public List<KetLuanCuocHopResponse> layKetLuanDaPhatHanhCuaToi(
            Integer nguoiDungId) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);

        return layKetLuanDaPhatHanh(nguoiDungId);
    }

    @Transactional(readOnly = true)
    public KetLuanCuocHopResponse layKetLuanTheoCuocHop(
            Integer cuocHopId,
            Integer nguoiDangNhapId) {

        KetLuanCuocHop ketLuan = timKetLuanDuocXem(cuocHopId, nguoiDangNhapId);
        return toResponse(ketLuan, quyenKetLuanService.quanLy(ketLuan, nguoiDangNhapId), nguoiDangNhapId);
    }

    private KetLuanCuocHopResponse toResponse(KetLuanCuocHop ketLuan) {
        return toResponse(ketLuan, true, null);
    }

    private KetLuanCuocHopResponse toResponse(KetLuanCuocHop ketLuan, boolean quanLy, Integer nguoiDungId) {
        CuocHop cuocHop = ketLuan.getCuocHop();

        LocalDateTime ketThuc = cuocHop.getThoiGianKetThucThucTe();
        LocalDate hanPhatHanh;
        if (ketThuc == null) {
            hanPhatHanh = null;
        } else {
            hanPhatHanh = ketThuc.toLocalDate().plusDays(3);
        }

        LocalDateTime ngayPhatHanh = ketLuan.getNgayPhatHanh();
        LocalDate ngayKiemTra;
        if (ngayPhatHanh == null) {
            ngayKiemTra = LocalDate.now();
        } else {
            ngayKiemTra = ngayPhatHanh.toLocalDate();
        }

        Boolean quaHanPhatHanh = hanPhatHanh == null
                ? null
                : ngayKiemTra.isAfter(hanPhatHanh);
        YeuCauPheDuyet yeuCau = yeuCauPheDuyetRepository
                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauOrderByYeuCauPheDuyetIdDesc(cuocHop.getCuocHopId(),
                        LoaiYeuCau.KET_LUAN)
                .orElse(null);

        boolean choChuTriDuyet = "CHO_DUYET".equals(ketLuan.getTrangThai()) && yeuCau != null;
        NguoiDung nguoiDuyet;
        if (choChuTriDuyet) {
            nguoiDuyet = cuocHop.getNguoiChuTri();
        } else if (yeuCau == null) {
                nguoiDuyet = null;
            } else {
                nguoiDuyet = yeuCau.getNguoiDuyet();
            }

        LichSuVanBanPhatHanh.HieuLuc hieuLuc;
        if ("DA_PHAT_HANH".equals(ketLuan.getTrangThai())) {
            hieuLuc = LichSuVanBanPhatHanh.xem(ketLuan.getTieuDe(), ketLuan.getNoiDung(), ketLuan.getLichSuSauPhatHanh());
        } else {
            hieuLuc = null;
        }
        return new KetLuanCuocHopResponse(
                ketLuan.getKetLuanId(),
                cuocHop.getCuocHopId(),
                cuocHop.getTieuDe(),
                hieuLuc == null ? ketLuan.getTieuDe() : hieuLuc.tieuDe(),
                hieuLuc == null ? ketLuan.getNoiDung() : hieuLuc.noiDung(),
                ketLuan.getTrangThai(),
                hanPhatHanh,
                quaHanPhatHanh,
                yeuCau == null ? null : yeuCau.getYeuCauPheDuyetId(),
                choChuTriDuyet ? "CHU_TRI" : yeuCau == null ? null : yeuCau.getCapPheDuyet(),
                nguoiDuyet == null ? null : nguoiDuyet.getNguoiDungId(),
                nguoiDuyet == null ? null : nguoiDuyet.getHoTen(),
                yeuCau == null || yeuCau.getTrangThai() != TrangThai.TRA_LAI
                        ? null
                        : layLyDoTraLai(yeuCau),
                ketLuan.getNguoiSoan().getHoTen(),
                yeuCau == null ? null : yeuCau.getThoiGianTrinh(),
                ketLuan.getNguoiPhatHanh() == null ? null : ketLuan.getNguoiPhatHanh().getHoTen(),
                ngayPhatHanh,
                quanLy ? hieuLuc : quyenPhanPhoi.banChoThanhVien(
                        ketLuan.getCuocHop().getCuocHopId(), "ket-luan", hieuLuc, nguoiDungId));
    }

    private void kiemTraNoiDungKetLuan(LuuKetLuanCuocHopRequest request) {
        if (request == null
                || request.tieuDe() == null
                || request.tieuDe().isBlank()
                || request.tieuDe().strip().length() > 255) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tiêu đề phải dài từ 1 đến 255 ký tự");
        }
    }

    private List<KetLuanCuocHopResponse> layKetLuanDaPhatHanh(Integer nguoiDungId) {
        List<KetLuanCuocHopResponse> ketQua = new ArrayList<>();
        for (KetLuanCuocHop ketLuanCuocHop :
                ketLuanCuocHopRepository.timKetLuanDaPhatHanhDuocXem(
                        nguoiDungId, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET)) {
            boolean quanLy = quyenKetLuanService.quanLy(ketLuanCuocHop, nguoiDungId);
            if (!quanLy && !quyenKetLuanService.duocXemBanDaPhatHanh(ketLuanCuocHop, nguoiDungId)) continue;
            KetLuanCuocHopResponse ketLuanCuocHopResponse = toResponse(ketLuanCuocHop, quanLy, nguoiDungId);
            ketQua.add(ketLuanCuocHopResponse);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private String layLyDoTraLai(YeuCauPheDuyet yeuCau) {
        LichSuPheDuyet lichSuPheDuyet =
                lichSuPheDuyetRepository
                        .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
                                yeuCau.getYeuCauPheDuyetId(), "KET_LUAN", "YEU_CAU_CHINH_SUA")
                        .orElse(null);
        if (lichSuPheDuyet == null) {
            return yeuCau.getGhiChuTrinh();
        }
        String giaTri = lichSuPheDuyet.getYKien();
        if (giaTri == null) {
            return yeuCau.getGhiChuTrinh();
        }
        return giaTri;
    }
}
