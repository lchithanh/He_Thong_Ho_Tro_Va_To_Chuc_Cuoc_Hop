package com.example.demo.model;

import com.example.demo.dto.response.KetQuaBieuQuyetResponse;

public final class BieuQuyetModel {
    private BieuQuyetModel() {
    }

    public record TongHopDaDong(
            String tieuDe,
            String phuongThuc,
            KetQuaBieuQuyetResponse ketQua,
            Integer phienGocId,
            Integer phienLaiDaDongId) {
        public TongHopDaDong(String tieuDe, String phuongThuc, KetQuaBieuQuyetResponse ketQua) {
            this(tieuDe, phuongThuc, ketQua, null, null);
        }
    }
}
