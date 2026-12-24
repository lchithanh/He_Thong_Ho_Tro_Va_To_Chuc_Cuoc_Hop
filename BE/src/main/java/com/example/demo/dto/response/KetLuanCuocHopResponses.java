package com.example.demo.dto.response;

public final class KetLuanCuocHopResponses {
    private KetLuanCuocHopResponses() {
    }

    public record TepKetLuanTaiXuong(String tenFile, byte[] noiDung) {
    }
}
