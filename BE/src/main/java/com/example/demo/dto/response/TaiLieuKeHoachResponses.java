package com.example.demo.dto.response;

public final class TaiLieuKeHoachResponses {
    private TaiLieuKeHoachResponses() {
    }

    public record TepTaiXuong(byte[] noiDung, String tenFile, String dinhDangFile) {
    }
}
