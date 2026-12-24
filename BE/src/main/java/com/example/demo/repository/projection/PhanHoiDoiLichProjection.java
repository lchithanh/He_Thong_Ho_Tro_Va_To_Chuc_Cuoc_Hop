package com.example.demo.repository.projection;

public final class PhanHoiDoiLichProjection {
    private PhanHoiDoiLichProjection() {
    }

    public record NguoiNhanDoiLich(Integer nguoiDungId, boolean batBuoc) {
    }
}
