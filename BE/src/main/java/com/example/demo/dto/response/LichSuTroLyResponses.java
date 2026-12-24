package com.example.demo.dto.response;

import java.time.LocalDateTime;

public final class LichSuTroLyResponses {
    private LichSuTroLyResponses() {
    }

    public record Lan(int id, LocalDateTime lucTao, String maNguon, String noiDung) {
    }
}
