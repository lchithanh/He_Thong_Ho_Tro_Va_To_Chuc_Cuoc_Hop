package com.example.demo.controller;

import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TrangThaiMayChuController {

    private final ApplicationAvailability trangThaiUngDung;

    public TrangThaiMayChuController(ApplicationAvailability trangThaiUngDung) {
        this.trangThaiUngDung = trangThaiUngDung;
    }

    // Chỉ kiểm tra Spring Boot đã sẵn sàng nhận yêu cầu, không truy vấn DB.
    @GetMapping(value = "/api/health", produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<String> kiemTra() {
        boolean sanSang = trangThaiUngDung.getReadinessState() == ReadinessState.ACCEPTING_TRAFFIC;
        HttpStatus status = sanSang ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
        String noiDung = sanSang ? "emeeting-ready" : "emeeting-not-ready";

        return ResponseEntity.status(status)
                .cacheControl(CacheControl.noStore())
                .body(noiDung);
    }
}
