package com.example.demo.ai.dto.response;

import java.util.Map;

import java.time.Instant;

public final class AiTacVuNenResponses {
    private AiTacVuNenResponses() {
    }

    public record TacVu(
            String id,
            String trangThai,
            String cheDo,
            Instant capNhat,
            Object ketQua,
            Map<String, Object> loi) {
    }
}
