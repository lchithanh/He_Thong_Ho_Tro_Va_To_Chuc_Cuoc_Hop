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
            throw loiKetQuaKhongHopLe();
        }
        try {
            JsonNode nutDuLieu = mapper.readTree(raw);
            if (nutDuLieu == null || !nutDuLieu.isObject() || nutDuLieu.size() != FIELDS.size()) {
                throw loiKetQuaKhongHopLe();
            }
            for (String field : FIELDS)
                if (!nutDuLieu.has(field)) {
                    throw loiKetQuaKhongHopLe();
                }
            JsonNode tasks = nutDuLieu.get("nhiemVu");
            if (!tasks.isArray() || tasks.size() > 100) {
                throw loiKetQuaKhongHopLe();
            }
            List<AiKetQuaPhanTich.NhiemVu> result = new ArrayList<>();
            for (JsonNode task : tasks) {
                if (!task.isObject() || task.size() != 3) {
                    throw loiKetQuaKhongHopLe();
                }
                result.add(
                                new AiKetQuaPhanTich.NhiemVu(
                                        docChuoi(task.get("noiDung"), false),
                                        docChuoi(task.get("phuTrach"), true),
                                        docChuoi(task.get("thoiHan"), true)));
            }
            return new AiKetQuaPhanTich(
                    docChuoi(nutDuLieu.get("tomTat"), false),
                    docDanhSachChuoi(nutDuLieu.get("thaoLuan")),
                    docDanhSachChuoi(nutDuLieu.get("quyetDinhDuKien")),
                    docDanhSachChuoi(nutDuLieu.get("vanDeTonDong")),
                    docDanhSachChuoi(nutDuLieu.get("thongTinCanDoiChieu")),
                    List.copyOf(result),
                    docDanhSachChuoi(nutDuLieu.get("thongTinThieu")));
        } catch (AiGeminiException e) {
            throw e;
        } catch (RuntimeException e) {
            throw loiKetQuaKhongHopLe();
        }
    }

    private static List<String> docDanhSachChuoi(JsonNode nutDuLieu) {
        if (nutDuLieu == null || !nutDuLieu.isArray() || nutDuLieu.size() > 100) {
            throw loiKetQuaKhongHopLe();
        }
        List<String> result = new ArrayList<>();
        for (JsonNode item : nutDuLieu)
            result.add(docChuoi(item, false));
        return List.copyOf(result);
    }

    private static String docChuoi(JsonNode nutDuLieu, boolean allowEmpty) {
        if (nutDuLieu == null || !nutDuLieu.isTextual()) {
            throw loiKetQuaKhongHopLe();
        }
        String s = nutDuLieu.asText().strip();
        if (s.length() > 20_000 || (!allowEmpty && s.isBlank())) {
            throw loiKetQuaKhongHopLe();
        }
        return s;
    }

    private static AiGeminiException loiKetQuaKhongHopLe() {
        return new AiGeminiException("Ket qua phan tich AI khong dung cau truc.", 502);
    }
}
