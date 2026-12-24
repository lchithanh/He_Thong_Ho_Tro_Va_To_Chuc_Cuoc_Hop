package com.example.demo.repository.projection;

public final class BauChonProjection {
    private BauChonProjection() {
    }

    public record VongDangMo(Integer vongBauId, String tieuDe, Integer soVong) {
    }
}
