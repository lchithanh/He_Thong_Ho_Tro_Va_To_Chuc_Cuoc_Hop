package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PhongKhachServiceTest {
    @Test
    void chiKhachCoMatMoiDuocTraoDoiTrongHop() {
        assertTrue(PhongKhachService.duocNoi(true, "BAT_BUOC", "CO_MAT"));
        assertTrue(PhongKhachService.duocNoi(true, "THONG_THUONG", "CO_MAT"));
        assertFalse(PhongKhachService.duocNoi(true, "DU_THINH", "CO_MAT"));
        assertFalse(PhongKhachService.duocNoi(true, "BAT_BUOC", "CHUA_DIEM_DANH"));
        assertFalse(PhongKhachService.duocNoi(true, "THONG_THUONG", "VANG_MAT"));
        assertFalse(PhongKhachService.duocNoi(false, "BAT_BUOC", "CO_MAT"));
        assertFalse(PhongKhachService.duocNoi(true, null, "CO_MAT"));
    }

    @Test
    void theoThoiGianThucTeVaTrangThaiHuy() {
        var h = new CuocHop();
        assertEquals("SAP_HOP", PhongKhachService.giaiDoan(h));
        h.setThoiGianBatDauThucTe(LocalDateTime.now());
        assertEquals("DANG_HOP", PhongKhachService.giaiDoan(h));
        h.setThoiGianKetThucThucTe(LocalDateTime.now());
        assertEquals("KET_THUC", PhongKhachService.giaiDoan(h));
        h.setTrangThai("DA_HUY");
        assertEquals("DA_HUY", PhongKhachService.giaiDoan(h));
    }
}
