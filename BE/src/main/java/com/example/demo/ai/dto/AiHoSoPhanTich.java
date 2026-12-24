package com.example.demo.ai.dto;

public record AiHoSoPhanTich(
        int phienAmId,
        int phienBan,
        String promptVersion,
        String model,
        Integer promptTokens,
        Integer outputTokens,
        Integer totalTokens,
        AiKetQuaPhanTich ketQua,
        AiSoLieuTrichXuat soLieu,
        java.util.List<AiDoiChieu> doiChieu,
        String cheDoPhanTich) {
    public AiHoSoPhanTich(
            int phienAmId,
            int phienBan,
            String promptVersion,
            String model,
            Integer promptTokens,
            Integer outputTokens,
            Integer totalTokens,
            AiKetQuaPhanTich ketQua,
            AiSoLieuTrichXuat soLieu,
            java.util.List<AiDoiChieu> doiChieu) {
        this(phienAmId, phienBan, promptVersion, model, promptTokens, outputTokens, totalTokens,
                ketQua, soLieu, doiChieu, null);
    }
}
