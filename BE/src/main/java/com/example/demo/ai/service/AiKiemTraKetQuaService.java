package com.example.demo.ai.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import com.example.demo.ai.dto.AiKetQuaPhanTich;
import com.example.demo.ai.exception.AiGeminiException;

/** Kiểm tra cấu trúc và chuẩn hóa kết quả phân tích do AI trả về. */
@Service
public class AiKiemTraKetQuaService {
    private final ObjectMapper mapper = new ObjectMapper();
    private static final Set<String> FIELDS = Set
            .of(
                    "tomTat",
                    "thaoLuan",
                    "quyetDinhDuKien",
                    "vanDeTonDong",
                    "thongTinCanDoiChieu",
                    "nhiemVu",
                    "thongTinThieu");

    /** Đọc JSON kết quả AI và chuyển thành mô hình phân tích của hệ thống. */
    public AiKetQuaPhanTich kiemTra(String raw) {
        if (raw == null || raw.isBlank() || raw.length() > 200_000) {
            throw invalid();
        }
        try {
            JsonNode nutDuLieu = mapper.readTree(raw);
            if (nutDuLieu == null || !nutDuLieu.isObject() || nutDuLieu.size() != FIELDS.size()) {
                throw invalid();
            }
            for (String field : FIELDS)
                if (!nutDuLieu.has(field)) {
                    throw invalid();
                }
            JsonNode tasks = nutDuLieu.get("nhiemVu");
            if (!tasks.isArray() || tasks.size() > 100) {
                throw invalid();
            }
            List<AiKetQuaPhanTich.NhiemVu> result = new ArrayList<>();
            for (JsonNode task : tasks) {
                if (!task.isObject() || task.size() != 3) {
                    throw invalid();
                }
                result.add(
                                new AiKetQuaPhanTich.NhiemVu(
                                        str(task.get("noiDung"), false),
                                        str(task.get("phuTrach"), true),
                                        str(task.get("thoiHan"), true)));
            }
            return new AiKetQuaPhanTich(
                    str(nutDuLieu.get("tomTat"), false),
                    strings(nutDuLieu.get("thaoLuan")),
                    strings(nutDuLieu.get("quyetDinhDuKien")),
                    strings(nutDuLieu.get("vanDeTonDong")),
                    strings(nutDuLieu.get("thongTinCanDoiChieu")),
                    List.copyOf(result),
                    strings(nutDuLieu.get("thongTinThieu")));
        } catch (AiGeminiException e) {
            throw e;
        } catch (RuntimeException e) {
            throw invalid();
        }
    }

    private static List<String> strings(JsonNode nutDuLieu) {
        if (nutDuLieu == null || !nutDuLieu.isArray() || nutDuLieu.size() > 100) {
            throw invalid();
        }
        List<String> result = new ArrayList<>();
        for (JsonNode item : nutDuLieu)
            result.add(str(item, false));
        return List.copyOf(result);
    }

    private static String str(JsonNode nutDuLieu, boolean allowEmpty) {
        if (nutDuLieu == null || !nutDuLieu.isTextual()) {
            throw invalid();
        }
        String s = nutDuLieu.asText().strip();
        if (s.length() > 20_000 || (!allowEmpty && s.isBlank())) {
            throw invalid();
        }
        return s;
    }

    private static AiGeminiException invalid() {
        return new AiGeminiException("Ket qua phan tich AI khong dung cau truc.", 502);
    }
}
