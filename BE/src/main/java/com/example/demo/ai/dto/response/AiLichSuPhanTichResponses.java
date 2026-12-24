package com.example.demo.ai.dto.response;

import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;

public final class AiLichSuPhanTichResponses {
    private AiLichSuPhanTichResponses() {
    }

    public record ChiTiet(int ketQuaAiId, LocalDateTime thoiGianKetThuc, JsonNode hoSo) {
    }
}
