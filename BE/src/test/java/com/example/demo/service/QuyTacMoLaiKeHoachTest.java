package com.example.demo.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static com.example.demo.service.QuyTacMoLaiKeHoach.*;

class QuyTacMoLaiKeHoachTest {
    @Test
    void chiThuKyDuocDeNghiMotLan() {
        assertTrue(duocDeNghi(true, true, true, null));
        assertFalse(duocDeNghi(true, false, true, null));
        assertFalse(duocDeNghi(false, true, true, null));
        assertFalse(duocDeNghi(true, true, false, null));
        assertFalse(duocDeNghi(true, true, true, DE_NGHI));
        assertFalse(duocDeNghi(true, true, true, TU_CHOI));
    }

    @Test
    void chiNguoiDaTuChoiDuocXuLyDeNghiDangCho() {
        assertTrue(duocXuLy(true, true, DE_NGHI));
        assertFalse(duocXuLy(true, false, DE_NGHI));
        assertFalse(duocXuLy(false, true, DE_NGHI));
        assertFalse(duocXuLy(true, true, DONG_Y));
        assertFalse(duocXuLy(true, true, TU_CHOI));
        assertFalse(duocXuLy(true, true, null));
    }

    @Test
    void khongXuLyDeNghiSaiPhienBan() {
        assertTrue(dungDeNghi(7, 7));
        assertFalse(dungDeNghi(7, 8));
        assertFalse(dungDeNghi(null, null));
    }

    @Test
    void trangThaiTuLichSu() {
        assertEquals("CHUA_DE_NGHI", trangThai(null));
        assertEquals("CHO_XU_LY", trangThai(DE_NGHI));
        assertEquals("DA_MO_LAI", trangThai(DONG_Y));
        assertEquals("KHONG_DONG_Y", trangThai(TU_CHOI));
    }
}
