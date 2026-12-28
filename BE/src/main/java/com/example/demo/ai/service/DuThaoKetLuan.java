package com.example.demo.ai.service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.JsonNode;

public record DuThaoKetLuan(String noiDung, List<String> canhBao) {
    private static final ObjectMapper JSON = new ObjectMapper();
    private static final Pattern KHONG_THUOC_PHAN_THAN = Pattern.compile(
            "(?iu)^(cộng hòa xã hội chủ nghĩa việt nam|độc lập\\s*[-–—]\\s*tự do\\s*[-–—]\\s*hạnh phúc"
            + "|kết luận cuộc họp|thông báo kết luận cuộc họp|chủ trì cuộc họp|thư ký cuộc họp)\\s*$");
    private static final Pattern KHOI_KET_QUA = Pattern.compile(
            "(?iu)(biểu quyết|bầu chọn)\\s*#\\d+|\\d+\\s*(phiếu|lượt chọn|%|/\\s*\\d+\\s*(người|cử tri|phiếu|lượt chọn))");
    private static final Pattern MA_NGUON = Pattern.compile("(?iu)\\[(?:GC|BB|BQ|BC)-\\d+\\]");

    public static DuThaoKetLuan doc(String phanHoi) {
        String json = phanHoi.strip();
        if (json.startsWith("```") && json.endsWith("```")) {
            json = json.replaceFirst("(?i)^```(json)?\\s*", "").replaceFirst("```$", "");
        }
        JsonNode duLieu = JSON.readTree(json);
        if (!duLieu.path("noiDung").isString() || !duLieu.path("canhBao").isArray()) {
            throw new IllegalArgumentException("Sai cấu trúc dự thảo kết luận");
        }
        List<String> canhBao = new ArrayList<>();
        for (JsonNode muc : duLieu.path("canhBao")) {
            if (!muc.isString()) {
                throw new IllegalArgumentException("Cảnh báo phải là văn bản");
            }
            if (!muc.asString().isBlank()) {
                canhBao.add(muc.asString().strip());
            }
        }
        List<String> cacDong = new ArrayList<>();
        for (String dong : duLieu.path("noiDung").asString().split("\\R")) {
            dong = dong.strip().replaceFirst("^#{1,6}\\s*", "").replace("**", "").strip();
            dong = MA_NGUON.matcher(dong).replaceAll("").strip();
            if (dong.matches("[-*_]{3,}") || KHONG_THUOC_PHAN_THAN.matcher(dong).matches()) {
                continue;
            }
            if (dong.contains("[CẦN THƯ KÝ")) {
                canhBao.add(dong);
                continue;
            }
            if (KHOI_KET_QUA.matcher(dong).find()) {
                throw new IllegalArgumentException("AI đã tự ghi lại số liệu kết quả");
            }
            cacDong.add(dong);
        }
        String noiDung = String.join("\n", cacDong).strip();
        if (noiDung.isBlank()) {
            throw new IllegalArgumentException("Thiếu nội dung kết luận");
        }
        return new DuThaoKetLuan(noiDung, List.copyOf(canhBao));
    }
}
