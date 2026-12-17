package com.example.demo.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static com.example.demo.service.QuyTacNghiSu.*;

class QuyTacNghiSuTest {
    @Test void chiMoKhiDangHopVaKhongCoMucDangThaoLuan() {
        assertFalse(chuyenHopLe(CHUA, DANG, false, false));
        assertFalse(chuyenHopLe(CHUA, DANG, true, true));
        assertTrue(chuyenHopLe(CHUA, DANG, true, false));
        assertTrue(chuyenHopLe(HOAN, DANG, true, false));
    }

    @Test void ghiNhanKetQuaVaNgoaiLeKhongTuDongThongQua() {
        assertFalse(chuyenHopLe(CHUA, XONG, true, false));
        assertTrue(chuyenHopLe(DANG, XONG, true, true));
        assertTrue(chuyenHopLe(DANG, HOAN, true, true));
        assertTrue(chuyenHopLe(CHUA, BO, false, false));
        assertFalse(chuyenHopLe(XONG, DANG, true, false));
        assertFalse(chuyenHopLe(BO, DANG, true, false));
        assertTrue(canGhiNhan(XONG));
        assertTrue(canGhiNhan(HOAN));
        assertTrue(canGhiNhan(BO));
        assertFalse(canGhiNhan(DANG));
    }
}
