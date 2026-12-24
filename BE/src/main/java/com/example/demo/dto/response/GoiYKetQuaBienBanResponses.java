package com.example.demo.dto.response;

import java.util.List;

public final class GoiYKetQuaBienBanResponses {
    private GoiYKetQuaBienBanResponses() {
    }

    public record GoiY(
            String ma,
            String loai,
            String tieuDe,
            String thamGia,
            String ketQua,
            String noiDung,
            List<String> canhBao,
            boolean batThuong) {
    }
}
