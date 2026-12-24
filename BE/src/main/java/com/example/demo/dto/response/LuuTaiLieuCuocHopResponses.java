package com.example.demo.dto.response;

public final class LuuTaiLieuCuocHopResponses {
    private LuuTaiLieuCuocHopResponses() {
    }

    public record TepTaiLieu(String tenFile, byte[] noiDung) {
    }
}
