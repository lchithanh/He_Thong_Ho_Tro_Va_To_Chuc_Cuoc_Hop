package com.example.demo.repository.projection;

public final class QuyTacKetThucCuocHopProjection {
    private QuyTacKetThucCuocHopProjection() {
    }

    public record Luot(
            Integer vongBauId,
            Integer vongTruocId,
            Integer cuocBauId,
            String tieuDe,
            Integer soVong,
            String trangThai) {
    }
}
