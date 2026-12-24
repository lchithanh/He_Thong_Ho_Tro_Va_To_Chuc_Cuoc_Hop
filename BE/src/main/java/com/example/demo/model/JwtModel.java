package com.example.demo.model;

import java.time.Instant;

public final class JwtModel {
    private JwtModel() {
    }

    public record PhienJwt(String tenDangNhap, Instant hetHanLuc, String maVaiTro) {
    }
}
