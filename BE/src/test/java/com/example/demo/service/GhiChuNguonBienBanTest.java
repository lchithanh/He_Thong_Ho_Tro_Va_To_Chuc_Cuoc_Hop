package com.example.demo.service;

import com.example.demo.repository.GhiChuCuocHopRepository;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import com.example.demo.entity.*;
import com.example.demo.repository.*;

class GhiChuNguonBienBanTest {
    @Test
    void khongCoGhiChuVanLayDuLieuDiemDanhVaThongTinHop() {
        var ghiChu = mock(GhiChuCuocHopRepository.class);
        when(ghiChu.danhSach(1)).thenReturn(List.of());
        var hopRepo = mock(CuocHopRepository.class);
        var bbRepo = mock(BienBanCuocHopRepository.class);
        var tvRepo = mock(ThanhVienCuocHopRepository.class);
        var khachRepo = mock(KhachMoiCuocHopRepository.class);
        var service = new GhiChuCuocHopService(
                ghiChu,
                mock(KetQuaXuLyAIRepository.class),
                hopRepo,
                mock(QuyenBienBanService.class),
                bbRepo,
                tvRepo,
                mock(CapNhatHoSoRealtime.class),
                khachRepo);
        var hop = new CuocHop();
        hop.setCuocHopId(1);
        hop.setTieuDe("Họp kiểm thử");
        hop.setTrangThai("DA_KET_THUC");
        hop.setThoiGianBatDauThucTe(LocalDateTime.of(2026, 12, 18, 9, 0));
        hop.setThoiGianKetThucThucTe(LocalDateTime.of(2026, 12, 18, 10, 0));
        when(hopRepo.findById(1)).thenReturn(Optional.of(hop));
        when(bbRepo.findByCuocHop_CuocHopId(1)).thenReturn(Optional.empty());
        var nd = new NguoiDung();
        nd.setHoTen("Thành viên A");
        var tv = new ThanhVienCuocHop();
        tv.setNguoiDung(nd);
        tv.setTrangThaiMoi("DA_XAC_NHAN");
        tv.setTrangThaiThamDu("CO_MAT");
        tv.setThoiGianRoiCuocHop(LocalDateTime.of(2026, 12, 18, 9, 30));
        when(tvRepo.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(1)).thenReturn(List.of(tv));
        var guest = new KhachMoi();
        guest.setHoTen("Khách B");
        guest.setDonViCongTac("Đơn vị X");
        var km = new KhachMoiCuocHop();
        km.setKhachMoi(guest);
        km.setTrangThaiMoi("DONG_Y");
        km.setTrangThaiThamDu("CO_MAT");
        when(khachRepo.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(1))
                .thenReturn(List.of(km));
        var ds = service.taoDuLieuBanNhap(1, 2, false);
        assertTrue(ds.noiDungGoc().contains("Chưa có ghi chú đã lưu"));
        assertTrue(ds.noiDungChinhThuc().contains("18/12/2026 10:00"));
        String noiDung = ds.noiDungChinhThuc();
        String diemDanh = service.layNoiDungDiemDanh(1, 2);
        assertTrue(noiDung.stripTrailing().endsWith(diemDanh), noiDung);
        assertTrue(diemDanh.contains("Danh sách người tham dự (02/02)"), diemDanh);
        assertTrue(diemDanh.contains("1. Thành viên A (đã rời cuộc họp)"), diemDanh);
        assertTrue(diemDanh.contains("2. Khách B – Đơn vị X (Khách mời)"), diemDanh);
        assertTrue(diemDanh.contains("Danh sách người vắng mặt (00)"), diemDanh);
        assertFalse(diemDanh.contains("Danh sách chưa điểm danh"), diemDanh);
    }
}
