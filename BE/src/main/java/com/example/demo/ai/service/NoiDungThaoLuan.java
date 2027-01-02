package com.example.demo.ai.service;

import java.util.HashMap;
import java.util.Map;

/** Tách phần AI viết trước khi xen kết quả biểu quyết chính thức vào mục 4. */
record NoiDungThaoLuan(String chuongTrinh, String baoCao, String thaoLuan, String ketLuan) {
    static NoiDungThaoLuan tach(String text) {
        Map<String, StringBuilder> cacMuc = new HashMap<>();
        // Dự thảo cũ không có nhãn được giữ nguyên trong phần thảo luận.
        String muc = "thaoLuan";
        for (String dong : text.lines().toList()) {
            switch (dong.strip()) {
                case "[CHUONG_TRINH]" -> muc = "chuongTrinh";
                case "[BAO_CAO]" -> muc = "baoCao";
                case "[THAO_LUAN]" -> muc = "thaoLuan";
                case "[KET_LUAN]" -> muc = "ketLuan";
                case "Kết luận cần xác nhận:", "Kết luận ghi nhận, cần thư ký xác nhận:" -> {
                    muc = "ketLuan";
                    cacMuc.computeIfAbsent(muc, k -> new StringBuilder()).append(dong).append('\n');
                }
                default -> cacMuc.computeIfAbsent(muc, k -> new StringBuilder()).append(dong).append('\n');
            }
        }
        return new NoiDungThaoLuan(
                lay(cacMuc, "chuongTrinh", "Lý do và chương trình"),
                lay(cacMuc, "baoCao", "Báo cáo"),
                lay(cacMuc, "thaoLuan", "Nội dung thảo luận"),
                lay(cacMuc, "ketLuan", "Kết luận của chủ trì"));
    }

    private static String lay(Map<String, StringBuilder> cacMuc, String ma, String ten) {
        var muc = cacMuc.get(ma);
        if (muc == null || muc.toString().isBlank()) return "[CẦN THƯ KÝ BỔ SUNG: " + ten + "]";
        return muc.toString().strip();
    }
}
