package com.example.demo.dto.response;

import java.time.LocalDateTime;

public final class TheoDoiThongBaoHopResponses {
    private TheoDoiThongBaoHopResponses() {
    }

    public record Muc(
            Integer id,
            String hoTen,
            String tieuDe,
            String loai,
            LocalDateTime ngayTao,
            boolean daDoc,
            LocalDateTime thoiGianDoc) {
    }
}
