package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class QuyTacThoiHanHopTest {
    @Test
    void guiMuonCoLyDoNhungKhongChoGioQuaKhu() {
        var now = LocalDateTime.of(2026, 12, 6, 10, 0);
        assertEquals(
                "Họp khẩn",
                QuyTacThoiHanHop.kiemTraGui(List.of(now.plusHours(2)), " Họp khẩn ", now));
        assertNull(QuyTacThoiHanHop.kiemTraGui(List.of(now.plusHours(72)), null, now));
        assertThrows(
                org.springframework.web.server.ResponseStatusException.class,
                () -> QuyTacThoiHanHop.kiemTraGui(List.of(now.plusHours(2)), " ", now));
        assertThrows(
                org.springframework.web.server.ResponseStatusException.class,
                () -> QuyTacThoiHanHop.kiemTraGui(List.of(now.minusMinutes(1)), "Khẩn", now));
    }

    @Test
    void kiemTra72Gio() {
        var now = LocalDateTime.of(2026, 12, 6, 10, 0);
        assertTrue(QuyTacThoiHanHop.hopLe(List.of(now.plusDays(3)), now));
        assertFalse(QuyTacThoiHanHop.hopLe(List.of(now.plusDays(3).minusSeconds(1)), now));
        assertFalse(QuyTacThoiHanHop.hopLe(List.of(), now));
        assertFalse(QuyTacThoiHanHop.hopLe(List.of(now.plusDays(4), now.plusDays(1)), now));
    }
}
