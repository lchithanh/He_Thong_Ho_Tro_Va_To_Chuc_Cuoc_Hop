package com.example.demo.dto.response;

import java.util.List;

public final class DoiChieuKetLuanResponses {
    private DoiChieuKetLuanResponses() {
    }

    public record NguonBienBan(
            Integer bienBanId,
            String tieuDe,
            String trangThai,
            int phienBan,
            String noiDung) {
    }

    public record Muc(
            String ma,
            String loai,
            String tieuDe,
            String noiDungNguon,
            String trangThai,
            boolean chan,
            List<String> canhBao) {
    }

    public record BaoCao(
            String phuongPhap,
            boolean duocTrinh,
            NguonBienBan bienBan,
            List<Muc> cacMuc,
            List<String> canhBao) {
    }
}
