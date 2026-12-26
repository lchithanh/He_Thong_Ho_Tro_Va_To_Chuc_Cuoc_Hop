package com.example.demo.ai.service;

import com.example.demo.ai.dto.AiSoLieuTrichXuat;
import com.example.demo.ai.exception.AiGeminiException;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
/** Kiểm tra và chuyển JSON số liệu trích xuất từ kết quả AI thành DTO an toàn. */
public class AiKiemTraSoLieuService {
    private final ObjectMapper mapper = new ObjectMapper();

    /** Phân tích JSON số liệu và ném lỗi nghiệp vụ nếu dữ liệu không hợp lệ. */
    public AiSoLieuTrichXuat kiemTra(String raw) {
        try {
            if (raw == null || raw.length() > 200000)
                throw invalid();
            var n = mapper.readTree(raw);
            if (n == null || !n.isObject() || n.size() != 2)
                throw invalid();
            Integer total = number(n.get("tongMoiKhiBatDau"));
            Integer present = number(n.get("coMatKhiBatDau"));
            if (total != null && present != null && present > total)
                throw invalid();
            return new AiSoLieuTrichXuat(total, present);
        } catch (RuntimeException e) {
            throw invalid();
        }
    }

    private static Integer number(JsonNode n) {
        if (n == null)
            throw invalid();
        if (n.isNull())
            return null;
        if (!n.isIntegralNumber() || !n.canConvertToInt() || n.asInt() < 0)
            throw invalid();
        return n.asInt();
    }

    private static AiGeminiException invalid() {
        return new AiGeminiException("So lieu AI khong hop le", 502);
    }
}
