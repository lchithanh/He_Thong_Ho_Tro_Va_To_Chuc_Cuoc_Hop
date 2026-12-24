package com.example.demo.dto.request;

public record LuuKetLuanCuocHopRequest(
        String tieuDe,
        String noiDung,
        Boolean kiemTraBanGoc,
        String tieuDeGoc,
        String noiDungGoc) {
    public LuuKetLuanCuocHopRequest(String tieuDe, String noiDung) {
        this(tieuDe, noiDung, false, null, null);
    }
}
