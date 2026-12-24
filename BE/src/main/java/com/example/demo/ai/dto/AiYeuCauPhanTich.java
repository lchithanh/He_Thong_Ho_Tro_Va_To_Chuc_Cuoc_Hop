package com.example.demo.ai.dto;

/** Snapshot of the exact transcript version used for analysis. */
public record AiYeuCauPhanTich(
        int cuocHopId,
        int phienAmId,
        int phienBan,
        boolean daHieuChinh,
        String noiDung) {
    public AiYeuCauPhanTich {
        if (cuocHopId <= 0
                || phienAmId <= 0
                || phienBan <= 0
                || noiDung == null
                || noiDung.isBlank()
                || noiDung.length() > 200_000) {
            throw new IllegalArgumentException("Du lieu phan tich khong hop le.");
        }
    }
}
