package com.example.demo.dto.response;

import java.time.LocalDateTime;

public final class KhoHoSoResponses {
    private KhoHoSoResponses() {
    }

    public record LanTai(String loai, String ten, LocalDateTime luc) {
    }
}
