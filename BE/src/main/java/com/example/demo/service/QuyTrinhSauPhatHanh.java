package com.example.demo.service;

import java.util.Set;

/** Kiểm tra quyền chuyển trạng thái độc lập với lưu trữ và giao diện. */
final class QuyTrinhSauPhatHanh {
    private QuyTrinhSauPhatHanh() {
    }

    static boolean daXong(String state) {
        return Set.of("DA_DUYET", "TU_CHOI", "HUY").contains(state);
    }

    static String chuyen(String state, boolean chuTri, String action) {
        if (state == null || daXong(state)) {
            if (chuTri && "GIAO".equals(action)) {
                return "CHO_TIEP_NHAN";
            }
            if (!chuTri && "TRINH".equals(action)) {
                return "CHO_DUYET";
            }
        } else if ("CHO_DUYET".equals(state) && chuTri) {
            if ("DUYET".equals(action)) {
                return "DA_DUYET";
            }
            if ("TRA_LAI".equals(action)) {
                return "CAN_SUA";
            }
            if ("TU_CHOI".equals(action)) {
                return "TU_CHOI";
            }
        } else if (chuTri && "HUY".equals(action)) {
            return "HUY";
        } else if (!chuTri) {
            if ("CHO_TIEP_NHAN".equals(state) && "NHAN".equals(action)) {
                return "DANG_XU_LY";
            }
            if (("DANG_XU_LY".equals(state) || "CAN_SUA".equals(state)) && "TRINH".equals(action)) {
                return "CHO_DUYET";
            }
        }
        throw new IllegalStateException(
                "Thao tác không phù hợp với vai trò hoặc trạng thái hiện tại");
    }
}
