
package com.example.demo.ai.service;

import com.example.demo.ai.exception.AiGeminiException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AiKiemTraSoLieuServiceTest {

    private final AiKiemTraSoLieuService service =
        new AiKiemTraSoLieuService();

    @Test
    void acceptsValidCounts() {
        var result = service.kiemTra("""
            {"tongMoiKhiBatDau":10,"coMatKhiBatDau":8}
            """);

        assertEquals(10, result.tongMoiKhiBatDau());
        assertEquals(8, result.coMatKhiBatDau());
    }

    @Test
    void acceptsBothCountsAsNull() {
        var result = service.kiemTra("""
            {"tongMoiKhiBatDau":null,"coMatKhiBatDau":null}
            """);

        assertNull(result.tongMoiKhiBatDau());
        assertNull(result.coMatKhiBatDau());
    }

    @Test
    void acceptsOneUnknownCount() {
        var result = service.kiemTra("""
            {"tongMoiKhiBatDau":10,"coMatKhiBatDau":null}
            """);

        assertEquals(10, result.tongMoiKhiBatDau());
        assertNull(result.coMatKhiBatDau());
    }

    @Test
    void rejectsNegativeTotal() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra("""
                {"tongMoiKhiBatDau":-1,"coMatKhiBatDau":0}
                """));
    }

    @Test
    void rejectsNegativeAttendance() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra("""
                {"tongMoiKhiBatDau":10,"coMatKhiBatDau":-1}
                """));
    }

    @Test
    void rejectsDecimalCounts() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra("""
                {"tongMoiKhiBatDau":10.5,"coMatKhiBatDau":8}
                """));
    }

    @Test
    void rejectsIntegerOverflow() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra("""
                {"tongMoiKhiBatDau":2147483648,"coMatKhiBatDau":8}
                """));
    }

    @Test
    void rejectsAttendanceGreaterThanTotal() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra("""
                {"tongMoiKhiBatDau":8,"coMatKhiBatDau":9}
                """));
    }

    @Test
    void rejectsMissingField() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra("""
                {"tongMoiKhiBatDau":10}
                """));
    }

    @Test
    void rejectsExtraField() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra("""
                {"tongMoiKhiBatDau":10,"coMatKhiBatDau":8,"ghiChu":"extra"}
                """));
    }

    @Test
    void rejectsArrayInsteadOfObject() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra("""
                [10,8]
                """));
    }

    @Test
    void rejectsStringInsteadOfNumber() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra("""
                {"tongMoiKhiBatDau":"10","coMatKhiBatDau":8}
                """));
    }

    @Test
    void rejectsBlankInput() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra(" "));
    }

    @Test
    void rejectsNullInput() {
        assertThrows(AiGeminiException.class, () ->
            service.kiemTra(null));
    }
}
