package com.example.demo.model;

public final class TrangThaiEmailDoiLichModel {
    private TrangThaiEmailDoiLichModel() {
    }

    public record LanGui(int lichHopId, String loai, int nguoiNhanId, int lanGui) {
    }
}
