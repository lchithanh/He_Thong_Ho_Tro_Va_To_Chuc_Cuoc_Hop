package com.example.demo.service;

import com.example.demo.dto.response.LichHopResponses;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class QuyTacDoiLichTest {

    @Test
    void coTheDeXuatLichMoiKhiLichCuDaQuaGio() {
        var now = java.time.LocalDateTime.of(2026, 12, 16, 10, 0);
        var han = ThaoTacLichHop.chonHanPhanHoiDoiLich(now, now.minusHours(1), now.plusHours(2), null);
        assertTrue(han.isAfter(now));
        assertTrue(han.isBefore(now.plusHours(2)));
    }

    @Test
    void lichMoiChiChotKhiMoiNguoiDongY() {
        assertFalse(new LichHopResponses.TienDoDoiLich(5, 4, 1).isDuocChot());
        assertFalse(new LichHopResponses.TienDoDoiLich(5, 4, 0).isDuocChot());
        assertTrue(new LichHopResponses.TienDoDoiLich(5, 5, 0).isDuocChot());
        assertTrue(new LichHopResponses.TienDoDoiLich(0, 0, 0).isDuocChot());
    }
}
