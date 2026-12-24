package com.example.demo.ai.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AiDoiChieuServiceTest {
    @Test
    void match() {
        assertEquals("KHOP", AiDoiChieuService.so("x", 9, 9).trangThai());
    }

    @Test
    void mismatch() {
        assertEquals("SAI_LECH", AiDoiChieuService.so("x", 9, 8).trangThai());
    }

    @Test
    void missingAi() {
        assertEquals("THIEU_DU_LIEU", AiDoiChieuService.so("x", null, 8).trangThai());
    }

    @Test
    void missingDb() {
        assertEquals("KHONG_CO_NGUON", AiDoiChieuService.so("x", 9, null).trangThai());
    }

    @Test
    void nullCounts() {
        assertNull(
                new AiKiemTraSoLieuService()
                        .kiemTra("{\"tongMoiKhiBatDau\":null,\"coMatKhiBatDau\":null}")
                        .coMatKhiBatDau());
    }

    @Test
    void impossibleCounts() {
        assertThrows(
                com.example.demo.ai.exception.AiGeminiException.class,
                () -> new AiKiemTraSoLieuService()
                        .kiemTra("{\"tongMoiKhiBatDau\":8,\"coMatKhiBatDau\":9}"));
    }
}
