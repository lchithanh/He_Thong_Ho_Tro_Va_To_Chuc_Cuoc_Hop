package com.example.demo.dto.response;

public final class TaiLieuCuocHopResponses {
    private TaiLieuCuocHopResponses() {
    }

    public record FileDeXuat(
            byte[] noiDung,
            String tenFile) {
    }
}
