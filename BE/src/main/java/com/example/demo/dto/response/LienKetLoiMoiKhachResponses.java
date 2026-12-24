package com.example.demo.dto.response;

import java.time.LocalDateTime;

public final class LienKetLoiMoiKhachResponses {
    private LienKetLoiMoiKhachResponses() {
    }

    public record CapNhat(long capNhatId, String noiDung, LocalDateTime ngayCapNhat) {
    }
}
