package com.example.demo.ai.service;

import com.example.demo.ai.dto.AiKetQuaPhanTich;
import com.example.demo.ai.exception.AiGeminiException;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
/** Kiểm tra cấu trúc và chuẩn hóa kết quả phân tích do AI trả về. */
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
        if (raw == null || raw.isBlank() || raw.length() > 200_000)
            throw invalid();
        try {
            JsonNode n = mapper.readTree(raw);
            if (n == null || !n.isObject() || n.size() != FIELDS.size())
                throw invalid();
            for (String field : FIELDS)
                if (!n.has(field))
                    throw invalid();
            JsonNode tasks = n.get("nhiemVu");
            if (!tasks.isArray() || tasks.size() > 100)
                throw invalid();
            List<AiKetQuaPhanTich.NhiemVu> result = new ArrayList<>();
            for (JsonNode task : tasks) {
                if (!task.isObject() || task.size() != 3)
                    throw invalid();
                result
                        .add(
                                new AiKetQuaPhanTich.NhiemVu(
                                        str(task.get("noiDung"), false),
                                        str(task.get("phuTrach"), true),
                                        str(task.get("thoiHan"), true)));
            }
            return new AiKetQuaPhanTich(
                    str(n.get("tomTat"), false),
                    strings(n.get("thaoLuan")),
                    strings(n.get("quyetDinhDuKien")),
                    strings(n.get("vanDeTonDong")),
                    strings(n.get("thongTinCanDoiChieu")),
                    List.copyOf(result),
                    strings(n.get("thongTinThieu")));
        } catch (AiGeminiException e) {
            throw e;
        } catch (RuntimeException e) {
            throw invalid();
        }
    }

    private static List<String> strings(JsonNode n) {
        if (n == null || !n.isArray() || n.size() > 100)
            throw invalid();
        List<String> result = new ArrayList<>();
        for (JsonNode item : n)
            result.add(str(item, false));
        return List.copyOf(result);
    }

    private static String str(JsonNode n, boolean allowEmpty) {
        if (n == null || !n.isTextual())
            throw invalid();
        String s = n.asText().strip();
        if (s.length() > 20_000 || (!allowEmpty && s.isBlank()))
            throw invalid();
        return s;
    }

    private static AiGeminiException invalid() {
        return new AiGeminiException("Ket qua phan tich AI khong dung cau truc.", 502);
    }
}
