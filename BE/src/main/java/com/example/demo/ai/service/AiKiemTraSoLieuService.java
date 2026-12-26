package com.example.demo.ai.service;

import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import com.example.demo.ai.dto.AiSoLieuTrichXuat;
import com.example.demo.ai.exception.AiGeminiException;

/** Kiểm tra và chuyển JSON số liệu trích xuất từ kết quả AI thành DTO an toàn. */
@Service
public class AiKiemTraSoLieuService {
    private final ObjectMapper mapper = new ObjectMapper();

    /** Phân tích JSON số liệu và ném lỗi nghiệp vụ nếu dữ liệu không hợp lệ. */
    public AiSoLieuTrichXuat kiemTra(String raw) {
        try {
            if (raw == null || raw.length() > 200000) {
                throw invalid();
            }
            JsonNode duLieu = mapper.readTree(raw);
            if (duLieu == null || !duLieu.isObject() || duLieu.size() != 2) {
                throw invalid();
            }
            Integer tongSoNguoiMoi = number(duLieu.get("tongMoiKhiBatDau"));
            Integer soNguoiCoMat = number(duLieu.get("coMatKhiBatDau"));
            if (tongSoNguoiMoi != null && soNguoiCoMat != null && soNguoiCoMat > tongSoNguoiMoi) {
                throw invalid();
            }
            return new AiSoLieuTrichXuat(tongSoNguoiMoi, soNguoiCoMat);
        } catch (RuntimeException e) {
            throw invalid();
        }
    }

    /** Giữ nguyên giá trị chưa biết. Số âm hoặc số vượt miền Integer là dữ liệu sai. */
    private static Integer number(JsonNode nutDuLieu) {
        if (nutDuLieu == null) {
            throw invalid();
        }
        if (nutDuLieu.isNull()) {
            return null;
        }
        if (!nutDuLieu.isIntegralNumber() || !nutDuLieu.canConvertToInt() || nutDuLieu.asInt() < 0) {
            throw invalid();
        }
        return nutDuLieu.asInt();
    }

    private static AiGeminiException invalid() {
        return new AiGeminiException("So lieu AI khong hop le", 502);
    }
}
