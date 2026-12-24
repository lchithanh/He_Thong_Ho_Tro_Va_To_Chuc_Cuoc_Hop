package com.example.demo.repository.projection;

import java.time.LocalDateTime;

public final class NhacChuanBiCuocHopProjection {
    private NhacChuanBiCuocHopProjection() {
    }

    public record Nhac(Integer cuocHopId, Integer nguoiDungId, LocalDateTime mocHop, String loai) {
    }
}
