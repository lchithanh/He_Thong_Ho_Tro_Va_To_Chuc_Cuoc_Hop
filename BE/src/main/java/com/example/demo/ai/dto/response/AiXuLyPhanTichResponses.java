package com.example.demo.ai.dto.response;

import com.example.demo.ai.dto.AiHoSoPhanTich;

public final class AiXuLyPhanTichResponses {
    private AiXuLyPhanTichResponses() {
    }

    public record KetQua(int ketQuaAiId, AiHoSoPhanTich hoSo) {
    }
}
