package com.example.demo.dto.response;

public final class TomTatHoSoKetThucResponses {
    private TomTatHoSoKetThucResponses() {
    }

    public record SoLieu(
            long soGhiChu,
            long soVongBauDaChot,
            long soVongBauDaDung,
            long soNghiQuyetThongQua,
            long soNghiQuyetChuaXuLy,
            boolean coNhapAI) {
    }
}
