package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import com.example.demo.entity.*;
import com.example.demo.repository.*;
import com.example.demo.repository.GhiChuCuocHopRepository;

class GhiChuNguonBienBanTest {
    @Test
    void khongCoGhiChuVanLayDuLieuDiemDanhVaThongTinHop() {
        // 1. Chuẩn bị cuộc họp không có ghi chú, có một thành viên và một khách mời.
        var ghiChu = mock(GhiChuCuocHopRepository.class);
        when(ghiChu.danhSach(1)).thenReturn(List.of());
        var cuocHopRepo = mock(CuocHopRepository.class);
        var bienBanRepo = mock(BienBanCuocHopRepository.class);
        var thanhVienRepo = mock(ThanhVienCuocHopRepository.class);
        var khachRepo = mock(KhachMoiCuocHopRepository.class);
        var service = new GhiChuCuocHopService(
                ghiChu,
                mock(KetQuaXuLyAIRepository.class),
                cuocHopRepo,
                mock(QuyenBienBanService.class),
                bienBanRepo,
                thanhVienRepo,
                mock(CapNhatHoSoRealtime.class),
                khachRepo);

        var cuocHop = new CuocHop();
        cuocHop.setCuocHopId(1);
        cuocHop.setTieuDe("Họp kiểm thử");
        cuocHop.setTrangThai("DA_KET_THUC");
        cuocHop.setThoiGianBatDauThucTe(LocalDateTime.of(2026, 12, 18, 9, 0));
        cuocHop.setThoiGianKetThucThucTe(LocalDateTime.of(2026, 12, 18, 10, 0));
        when(cuocHopRepo.findById(1)).thenReturn(Optional.of(cuocHop));
        when(bienBanRepo.findByCuocHop_CuocHopId(1)).thenReturn(Optional.empty());

        var nguoiDung = new NguoiDung();
        nguoiDung.setHoTen("Thành viên A");
        var thanhVien = new ThanhVienCuocHop();
        thanhVien.setNguoiDung(nguoiDung);
        thanhVien.setTrangThaiMoi("DA_XAC_NHAN");
        thanhVien.setTrangThaiThamDu("CO_MAT");
        thanhVien.setThoiGianRoiCuocHop(LocalDateTime.of(2026, 12, 18, 9, 30));
        when(thanhVienRepo.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(1)).thenReturn(List.of(thanhVien));

        var khach = new KhachMoi();
        khach.setHoTen("Khách B");
        khach.setDonViCongTac("Đơn vị X");
        var khachMoi = new KhachMoiCuocHop();
        khachMoi.setKhachMoi(khach);
        khachMoi.setTrangThaiMoi("DONG_Y");
        khachMoi.setTrangThaiThamDu("CO_MAT");
        when(khachRepo.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(1))
                .thenReturn(List.of(khachMoi));

        // 2. Lấy bản nháp và dữ liệu điểm danh dùng cho AI.
        var banNhap = service.taoDuLieuBanNhap(1, 2, false);
        nguoiDung.setChucVu("Giám đốc");
        cuocHop.setNguoiChuTri(nguoiDung);
        var nguon = service.layDuLieuBienBan(1, 2);
        assertTrue(nguon.chuTri().equals("Thành viên A – Giám đốc"));
        String diemDanh = nguon.diemDanh();
        String noiDung = banNhap.noiDungChinhThuc();

        // 3. Hai nguồn phải khớp, kể cả khi thư ký chưa ghi chú.
        assertTrue(banNhap.noiDungGoc().contains("Chưa có ghi chú đã lưu"));
        assertTrue(noiDung.contains("18/12/2026 10:00"));
        assertTrue(noiDung.stripTrailing().endsWith(diemDanh), noiDung);
        assertTrue(diemDanh.contains("Tổng số tham dự: 02/02"), diemDanh);
        assertTrue(diemDanh.contains("1. Thành viên A (đã rời cuộc họp)"), diemDanh);
        assertTrue(diemDanh.contains("1. Khách B – Đơn vị X (Khách mời)"), diemDanh);
        assertTrue(diemDanh.contains("Danh sách người vắng mặt (00)"), diemDanh);
        assertFalse(diemDanh.contains("Danh sách chưa điểm danh"), diemDanh);
    }
}
