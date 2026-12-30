package com.example.demo.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import com.example.demo.dto.response.TrangDanhSachResponse;
import com.example.demo.dto.response.HoSoSauHopResponse;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TienDoVanBan;
import static org.junit.jupiter.api.Assertions.*;

class PhanTrangHoSoTest {
    @Test
    void trangKhongBocLaiTuDauVaNguongToiDa() {
        var trang = TrangDanhSachResponse.tu(List.of(1, 2, 3, 4, 5), 1, 2, 8, Map.of());
        assertEquals(List.of(3, 4), trang.danhSach());
        assertEquals(5, trang.tongSo());
        assertEquals(8, trang.tongToanBo());
        assertEquals(List.of(5), TrangDanhSachResponse.tu(List.of(1, 2, 3, 4, 5), 99, 2, 5, Map.of()).danhSach());
        assertEquals(50, TrangDanhSachResponse.tu(List.of(), -1, 500, 0, Map.of()).coTrang());
    }

    @Test
    void locNgayVaTiengVietKhongDau() {
        assertTrue(LocDanhSachHoSo.khopTuKhoa("Họp điều hành", "dieu hanh"));
        assertTrue(LocDanhSachHoSo.khopNgay(LocalDateTime.of(2026, 12, 30, 23, 15),
                LocalDate.of(2026, 12, 30), LocalDate.of(2026, 12, 30)));
        assertFalse(LocDanhSachHoSo.khopNgay(null, LocalDate.of(2026, 12, 30), null));
    }

    @Test
    void locViecPhanPhoiChiDanhChoNguoiQuanLy() {
        var bb = new TienDoVanBan("bien-ban", "DA_PHAT_HANH", 2, 0, 5, true, null);
        var kl = new TienDoVanBan("ket-luan", "DA_PHAT_HANH", 1, 3, 5, true, null);
        var hop = new HoSoSauHopResponse(1, "Họp", "CH01", true, true, null, null, null, List.of(bb, kl));
        assertTrue(DanhSachHoSoSauHopService.khopLoc(hop, "du"));
        assertTrue(DanhSachHoSoSauHopService.khopLoc(hop, "chua-cap"));
        assertTrue(DanhSachHoSoSauHopService.khopLoc(hop, "viec"));
        var thanhVien = new HoSoSauHopResponse(1, "Họp", "CH01", false, false, null, null, null, List.of(bb, kl));
        assertFalse(DanhSachHoSoSauHopService.khopLoc(thanhVien, "chua-cap"));
        assertFalse(DanhSachHoSoSauHopService.khopLoc(thanhVien, "viec"));
    }

    @Test
    void locTrangThaiHienThiCuaDeXuat() {
        assertEquals("TRA_LAI", DanhSachDeXuatPhanTrangService.trangThaiHienThi("DANG_CHUAN_BI", "LAP_KE_HOACH", "MO_LAI"));
        assertEquals("MO_LAI", DanhSachDeXuatPhanTrangService.nhanTrangThai("TRA_LAI", "LAP_KE_HOACH", "MO_LAI"));
        assertEquals("CHO_DUYET", DanhSachDeXuatPhanTrangService.trangThaiHienThi("DANG_CHUAN_BI", "CHO_TRUONG_PHONG", null));
        assertEquals("CHO_TRUONG_PHONG", DanhSachDeXuatPhanTrangService.nhanTrangThai("CHO_DUYET", "CHO_TRUONG_PHONG", null));
    }
}
