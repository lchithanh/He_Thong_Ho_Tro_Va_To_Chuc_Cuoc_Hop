package com.example.demo.dto.response;

public final class TrangThaiEmailDoiLichResponses {
    private TrangThaiEmailDoiLichResponses() {
    }

    public record KetQua(String loai, Integer nguoiNhanId, String hoTen, String trangThai) {
    }
}
