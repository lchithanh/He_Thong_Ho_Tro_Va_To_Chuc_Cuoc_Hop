package com.example.demo.dto.response;

import java.time.LocalDateTime;

public final class MoRongKetLuanResponses {
    private MoRongKetLuanResponses() {
    }

    public record PhienBan(
            Integer phienBanId,
            String hoTen,
            String tieuDe,
            String noiDung,
            LocalDateTime ngayTao) {
    }
}
