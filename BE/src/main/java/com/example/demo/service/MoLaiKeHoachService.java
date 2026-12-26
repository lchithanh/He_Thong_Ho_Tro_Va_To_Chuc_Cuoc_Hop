package com.example.demo.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.MoLaiKeHoachResponses.HoSoChoMoLai;
import com.example.demo.dto.response.MoLaiKeHoachResponses.TrangThaiMoLai;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichSuPheDuyet;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.LichSuPheDuyetRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

import lombok.RequiredArgsConstructor;

/** Tiếp nhận và xử lý đề nghị mở lại kế hoạch sau khi bị từ chối. */
@Service
@RequiredArgsConstructor
public class MoLaiKeHoachService {
    private final CuocHopRepository cuocHopRepository;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final LichSuPheDuyetRepository lichSuPheDuyetRepository;
    private final HoSoPheDuyetKeHoachService hoSoPheDuyet;
    private final PhanCongXuLyKeHoachService phanCong;
    private final PhanQuyenCuocHopService phanQuyenCuocHop;
    private final PhanQuyenPheDuyetService phanQuyenPheDuyet;
    private final NguoiDungHienTaiService nguoiDungHienTai;
    private final LichSuPheDuyetService lichSu;
    private final ThongBaoService thongBao;

    @Transactional(readOnly = true)
    public TrangThaiMoLai layTrangThai(Integer cuocHopId, Integer yeuCauId, Integer nguoiId) {
        nguoiDungHienTai.layTaiKhoanHoatDong(nguoiId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ"));
        if (!phanQuyenCuocHop.coQuyenXemChiTietDeXuat(cuocHop, nguoiId)) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không có quyền xem hồ sơ");
        }
        YeuCauPheDuyet yeuCauPheDuyet = kiemTraLanTuChoi(cuocHop, yeuCauId);
        return taoTrangThai(cuocHop, yeuCauPheDuyet, nguoiId);
    }

    /** Chỉ đưa vào danh sách những đề nghị mà người đang đăng nhập có thể quyết định. */
    @Transactional(readOnly = true)
    public List<HoSoChoMoLai> layChoXuLy(Integer nguoiId) {
        nguoiDungHienTai.layTaiKhoanHoatDong(nguoiId);
        List<YeuCauPheDuyet> danhSach = yeuCauPheDuyetRepository.timDeNghiMoLaiChoXuLy(
                LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.TU_CHOI, nguoiId);
        List<HoSoChoMoLai> ketQua = new ArrayList<>();
        for (YeuCauPheDuyet yeuCau : danhSach) {
            CuocHop cuocHop = yeuCau.getCuocHop();
            HoSoChoMoLai hoSo = new HoSoChoMoLai(
                    cuocHop.getCuocHopId(),
                    yeuCau.getYeuCauPheDuyetId(),
                    cuocHop.getTieuDe(),
                    taoTrangThai(cuocHop, yeuCau, nguoiId));
            if (hoSo.moLai().duocXuLy()) {
                ketQua.add(hoSo);
            }
        }
        return List.copyOf(ketQua);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void deNghi(Integer cuocHopId, Integer yeuCauId, Integer nguoiId, String lyDo) {
        nguoiDungHienTai.layTaiKhoanHoatDong(nguoiId);
        CuocHop cuocHop = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        YeuCauPheDuyet yeuCauPheDuyet = kiemTraLanTuChoi(cuocHop, yeuCauId);
        if (!phanCong.laThuKyBanDau(cuocHopId, nguoiId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký lập kế hoạch ban đầu được đề nghị mở lại");
        }
        TrangThaiMoLai tt = taoTrangThai(cuocHop, yeuCauPheDuyet, nguoiId);
        if (!tt.duocDeNghi()) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Hồ sơ không còn được đề nghị mở lại hoặc đã có đề nghị");
        }
        String noiDung = kiemTraLyDo(lyDo);
        NguoiDung nguoiTuChoi = layLichSu(yeuCauPheDuyet, "TU_CHOI").getNguoiPheDuyet();
        lichSu
                .ghiNhan(cuocHopId,
                        null,
                        null,
                        nguoiId,
                        "KE_HOACH",
                        QuyTacMoLaiKeHoach.DE_NGHI,
                        noiDung,
                        yeuCauPheDuyet);
        thongBao.gui(cuocHop,
                        nguoiId,
                        "KE_HOACH_DE_NGHI_MO_LAI",
                        "Có đề nghị mở lại hồ sơ cuộc họp",
                        cuocHop.getTieuDe() + " — " + noiDung,
                        nguoiTuChoi,
                        cuocHop.getNguoiDeXuat());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void xuLy(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer deNghiId,
            Integer nguoiId,
            boolean dongY,
            String yKien) {
        nguoiDungHienTai.layTaiKhoanHoatDong(nguoiId);
        CuocHop cuocHop = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        YeuCauPheDuyet yeuCauPheDuyet = kiemTraLanTuChoi(cuocHop, yeuCauId);
        LichSuPheDuyet tuChoi = layLichSu(yeuCauPheDuyet, "TU_CHOI");
        if (!duocQuyetDinh(yeuCauPheDuyet, tuChoi, nguoiId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ người đã từ chối hồ sơ và còn thẩm quyền mới được quyết định mở lại");
        }
        TrangThaiMoLai tt = taoTrangThai(cuocHop, yeuCauPheDuyet, nguoiId);
        if (!tt.duocXuLy() || !QuyTacMoLaiKeHoach.dungDeNghi(tt.deNghiId(), deNghiId)) {
            throw loi(HttpStatus.CONFLICT, "Đề nghị không còn chờ xử lý. Hãy tải lại hồ sơ");
        }
        String noiDung = kiemTraLyDo(yKien);
        LichSuPheDuyet deNghi = layLichSu(yeuCauPheDuyet, QuyTacMoLaiKeHoach.DE_NGHI);
        if (dongY) {
            // Không đổi trạng thái yêu cầu cũ, lịch cũ hoặc lời mời đã đóng.
            ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.moLaiKeHoachBiTuChoi(cuocHop));
        }
        lichSu
                .ghiNhan(cuocHopId,
                        null,
                        null,
                        nguoiId,
                        "KE_HOACH",
                        dongY ? QuyTacMoLaiKeHoach.DONG_Y : QuyTacMoLaiKeHoach.TU_CHOI,
                        noiDung,
                        yeuCauPheDuyet);
        thongBao.gui(cuocHop,
                        nguoiId,
                        dongY ? "KE_HOACH_DA_MO_LAI" : "KE_HOACH_KHONG_MO_LAI",
                        dongY
                                ? "Đã cho phép chỉnh sửa và trình lại kế hoạch"
                                : "Đề nghị mở lại hồ sơ không được đồng ý",
                        cuocHop.getTieuDe() + " — " + noiDung,
                        deNghi.getNguoiPheDuyet(),
                        phanCong.layThuKyBanDau(cuocHopId),
                        cuocHop.getNguoiDeXuat(),
                        yeuCauPheDuyet.getThuKyBanGiao());
    }

    private YeuCauPheDuyet kiemTraLanTuChoi(CuocHop cuocHop, Integer yeuCauId) {
        YeuCauPheDuyet yeuCauPheDuyet = phanCong.layLanTrinhMoiNhat(cuocHop.getCuocHopId());
        if (yeuCauPheDuyet == null
                || yeuCauPheDuyet.getTrangThai() != TrangThai.TU_CHOI
                || !Objects.equals(yeuCauId, yeuCauPheDuyet.getYeuCauPheDuyetId())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ xử lý lần trình bị từ chối mới nhất");
        }
        return yeuCauPheDuyet;
    }

    private TrangThaiMoLai taoTrangThai(CuocHop cuocHop, YeuCauPheDuyet yeuCauPheDuyet, Integer nguoiId) {
        LichSuPheDuyet tuChoi = layLichSu(yeuCauPheDuyet, "TU_CHOI");
        LichSuPheDuyet deNghi = layLichSu(yeuCauPheDuyet, QuyTacMoLaiKeHoach.DE_NGHI);
        LichSuPheDuyet moiNhat = lichSuPheDuyetRepository
                .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
                        yeuCauPheDuyet.getYeuCauPheDuyetId(),
                        "KE_HOACH",
                        List.of(QuyTacMoLaiKeHoach.DE_NGHI,
                                        QuyTacMoLaiKeHoach.DONG_Y,
                                        QuyTacMoLaiKeHoach.TU_CHOI))
                .orElse(null);
        String hanhDong = moiNhat == null ? null : moiNhat.getHanhDong();
        boolean hoSoDaDong = ThaoTacCuocHop.biTuChoi(cuocHop)
                && "KET_THUC".equals(cuocHop.getBuocXuLyHienTai())
                && !ThaoTacCuocHop.daBatDau(cuocHop)
                && !ThaoTacCuocHop.daKetThuc(cuocHop);
        NguoiDung nguoiTuChoi = tuChoi == null ? null : tuChoi.getNguoiPheDuyet();
        boolean coNguoiQuyetDinh = nguoiTuChoi != null
                && duocQuyetDinh(yeuCauPheDuyet, tuChoi, nguoiTuChoi.getNguoiDungId());
        boolean laThuKy = phanCong.laThuKyBanDau(cuocHop.getCuocHopId(), nguoiId)
                && !Objects
                        .equals(nguoiId, nguoiTuChoi == null ? null : nguoiTuChoi.getNguoiDungId());
        boolean laNguoiQuyetDinh = coNguoiQuyetDinh
                && Objects.equals(nguoiId, nguoiTuChoi.getNguoiDungId());
        boolean daXuLy = moiNhat != null && !QuyTacMoLaiKeHoach.DE_NGHI.equals(hanhDong);
        return new TrangThaiMoLai(
                QuyTacMoLaiKeHoach.trangThai(hanhDong),
                deNghi == null ? null : deNghi.getLichSuPheDuyetId(),
                ten(deNghi == null ? null : deNghi.getNguoiPheDuyet()),
                deNghi == null ? null : deNghi.getYKien(),
                deNghi == null ? null : deNghi.getThoiGianPheDuyet(),
                ten(nguoiTuChoi),
                daXuLy ? moiNhat.getYKien() : null,
                daXuLy ? moiNhat.getThoiGianPheDuyet() : null,
                QuyTacMoLaiKeHoach.duocDeNghi(hoSoDaDong, laThuKy, coNguoiQuyetDinh, hanhDong),
                QuyTacMoLaiKeHoach.duocXuLy(hoSoDaDong, laNguoiQuyetDinh, hanhDong));
    }

    private boolean duocQuyetDinh(YeuCauPheDuyet yeuCauPheDuyet, LichSuPheDuyet tuChoi, Integer nguoiId) {
        if (tuChoi == null
                || tuChoi.getNguoiPheDuyet() == null
                || !Objects.equals(nguoiId, tuChoi.getNguoiPheDuyet().getNguoiDungId())
                || !NguoiDungHienTaiService.dangHoatDong(tuChoi.getNguoiPheDuyet())) {
            return false;
        }
        try {
            if (yeuCauPheDuyet.getThuKyTiepNhan() != null
                    && Objects.equals(nguoiId, yeuCauPheDuyet.getThuKyTiepNhan().getNguoiDungId())) {
                phanQuyenPheDuyet.kiemTraThuKyNhan(yeuCauPheDuyet, nguoiId);
            } else {
                phanQuyenPheDuyet.kiemTraDanhTinhVaCapDuyet(yeuCauPheDuyet, nguoiId);
            }
            return true;
        } catch (ResponseStatusException ex) {
            return false;
        }
    }

    private LichSuPheDuyet layLichSu(YeuCauPheDuyet yeuCauPheDuyet, String hanhDong) {
        return lichSuPheDuyetRepository
                .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
                        yeuCauPheDuyet.getYeuCauPheDuyetId(),
                        "KE_HOACH",
                        hanhDong)
                .orElse(null);
    }

    private static String ten(NguoiDung nguoiDung) {
        return nguoiDung == null ? null : nguoiDung.getHoTen();
    }

    private String kiemTraLyDo(String lyDo) {
        if (lyDo == null || lyDo.isBlank() || lyDo.strip().length() > 2000) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do từ 1 đến 2000 ký tự");
        }
        return lyDo.strip();
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
