package com.example.demo.dto.response;

import java.util.List;

public final class DoiChieuBienBanResponses {
    private DoiChieuBienBanResponses() {
    }

    public record Muc(
            String ma,
            String loai,
            String tieuDe,
            String trangThai,
            String noiDungNguon,
            List<String> canhBao) {
    }

    public record BaoCao(String phuongPhap, boolean duocTrinh, List<Muc> cacMuc) {
    }
}
