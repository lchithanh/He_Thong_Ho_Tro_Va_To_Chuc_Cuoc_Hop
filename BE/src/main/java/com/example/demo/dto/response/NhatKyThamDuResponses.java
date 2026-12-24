package com.example.demo.dto.response;

public final class NhatKyThamDuResponses {
    private NhatKyThamDuResponses() {
    }

    public record Moc(
            Integer nguoiDungId,
            String hoTen,
            String hanhDong,
            String thoiDiem,
            Integer nguoiGhiNhanId,
            String roiLucTruoc) {
    }
}
