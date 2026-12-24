package com.example.demo.dto.response;

public final class TaiLieuKetLuanResponses {
    private TaiLieuKetLuanResponses() {
    }

    public record TepKetLuanTaiXuong(String tenFile, byte[] noiDung) {
    }
}
