package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import com.example.demo.dto.response.KetQuaBieuQuyetResponse;

class LuongSauBatDauTest {
    @Test
    void giaHanTuGioHienHanhHoacGioThucTeNeuDaQuaHan() {
        var now = LocalDateTime.of(2026, 12, 17, 15, 0);
        assertEquals(
                now.plusMinutes(45),
                GiaHanCuocHopService.mocKetThucMoi(now.plusMinutes(30), now, 15));
        assertEquals(
                now.plusMinutes(15),
                GiaHanCuocHopService.mocKetThucMoi(now.minusMinutes(5), now, 15));
    }

    private KetQuaBieuQuyetResponse kq(
            String trangThai,
            String ketQua,
            boolean dat,
            boolean hoa,
            Integer thang) {
        return new KetQuaBieuQuyetResponse(
                1,
                trangThai,
                5,
                3,
                thang,
                hoa,
                List.of(),
                ketQua,
                List.of(),
                "CONG_KHAI",
                null,
                null,
                dat);
    }

    @Test
    void bieuQuyetLaiChiKhiChuaCoKetQuaHopLe() {
        assertTrue(
                BieuQuyetLaiService
                        .coTheBieuQuyetLai(
                                kq("DA_DONG", "KHONG_DU_DIEU_KIEN", false, false, null),
                                true));
        assertTrue(
                BieuQuyetLaiService
                        .coTheBieuQuyetLai(kq("DA_DONG", "CHUA_DAT_DA_SO", true, false, 2), true));
        assertTrue(
                BieuQuyetLaiService
                        .coTheBieuQuyetLai(kq("DA_DONG", null, true, true, null), false));
        assertFalse(
                BieuQuyetLaiService
                        .coTheBieuQuyetLai(kq("DA_DONG", "KHONG_THONG_QUA", true, false, 2), true));
        assertFalse(
                BieuQuyetLaiService
                        .coTheBieuQuyetLai(kq("DA_DONG", "THONG_QUA", true, false, 2), true));
        assertFalse(
                BieuQuyetLaiService
                        .coTheBieuQuyetLai(kq("DANG_MO", null, false, false, null), false));
    }
}
