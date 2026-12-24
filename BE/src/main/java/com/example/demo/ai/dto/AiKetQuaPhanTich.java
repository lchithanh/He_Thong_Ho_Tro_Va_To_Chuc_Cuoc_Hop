package com.example.demo.ai.dto;

import java.util.List;

/** Unverified suggestions, never authoritative meeting decisions. */
public record AiKetQuaPhanTich(
        String tomTat,
        List<String> thaoLuan,
        List<String> quyetDinhDuKien,
        List<String> vanDeTonDong,
        List<String> thongTinCanDoiChieu,
        List<NhiemVu> nhiemVu,
        List<String> thongTinThieu) {
    public record NhiemVu(String noiDung, String phuTrach, String thoiHan) {
    }
}
