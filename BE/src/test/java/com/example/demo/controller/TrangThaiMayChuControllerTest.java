package com.example.demo.controller;

import org.junit.jupiter.api.Test;
import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class TrangThaiMayChuControllerTest {

    @Test
    void tra200KhiSanSang() {
        ApplicationAvailability trangThai = mock(ApplicationAvailability.class);
        when(trangThai.getReadinessState()).thenReturn(ReadinessState.ACCEPTING_TRAFFIC);
        var phanHoi = new TrangThaiMayChuController(trangThai).kiemTra();

        assertEquals(HttpStatus.OK, phanHoi.getStatusCode());
        assertEquals("emeeting-ready", phanHoi.getBody());
        assertEquals("no-store", phanHoi.getHeaders().getCacheControl());
    }

    @Test
    void tra503KhiChuaSanSang() {
        ApplicationAvailability trangThai = mock(ApplicationAvailability.class);
        when(trangThai.getReadinessState()).thenReturn(ReadinessState.REFUSING_TRAFFIC);
        var phanHoi = new TrangThaiMayChuController(trangThai).kiemTra();

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, phanHoi.getStatusCode());
        assertEquals("emeeting-not-ready", phanHoi.getBody());
    }
}
