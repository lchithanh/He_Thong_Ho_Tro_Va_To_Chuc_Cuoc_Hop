package com.example.demo.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Kiểm tra riêng quyền soạn, đối chiếu và đọc kết luận của cuộc họp. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class QuyenKetLuanService {
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final ThanhVienCuocHopRepository thanhVienCuocHopRepository;
    private final CuocHopRepository cuocHopRepository;

    void kiemTraThuKy(CuocHop cuocHop, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        if (!phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký cuộc họp được bàn giao sau khi duyệt cuối mới được xử lý kết luận");
        }
    }

    void kiemTraQuyenDoiChieu(CuocHop cuocHop, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        if (!ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId)) {
            kiemTraThuKy(cuocHop, nguoiDungId);
        }
    }

    void kiemTraQuyenXem(KetLuanCuocHop ketLuan, Integer nguoiDangNhapId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);
        Integer cuocHopId = ketLuan.getCuocHop().getCuocHopId();
        boolean duocXem = ThaoTacCuocHop
                .laNguoiChuTri(
                        ketLuan.getCuocHop(),
                        nguoiDangNhapId)
                || phanCongXuLyKeHoachService.laThuKyToChuc(ketLuan.getCuocHop(), nguoiDangNhapId)
                || thanhVienCuocHopRepository
                        .existsByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndVaiTroTaiCuocHop(
                                cuocHopId,
                                nguoiDangNhapId,
                                "THU_KY")
                || ("DA_PHAT_HANH".equals(ketLuan.getTrangThai())
                        && cuocHopRepository
                                .coQuyenDocVanBanDaPhatHanh(
                                        cuocHopId,
                                        nguoiDangNhapId,
                                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                                        TrangThai.DA_DUYET));

        if (!duocXem) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem kết luận cuộc họp");
        }

    }
}
