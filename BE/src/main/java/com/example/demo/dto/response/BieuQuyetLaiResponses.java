package com.example.demo.dto.response;

public final class BieuQuyetLaiResponses {
    private BieuQuyetLaiResponses() {
    }

    public record Lan(Integer phienGocId, Integer phienMoiId, String lyDo, String thoiDiem) {
    }
}
