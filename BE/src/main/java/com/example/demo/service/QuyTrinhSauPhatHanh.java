package com.example.demo.service;

import java.util.Set;

/** Kiểm tra quyền chuyển trạng thái độc lập với lưu trữ và giao diện. */
final class QuyTrinhSauPhatHanh {
    private static final Set<String> TRANG_THAI_KET_THUC = Set.of("DA_DUYET", "TU_CHOI", "HUY");

    private QuyTrinhSauPhatHanh() {
    }

    static boolean daXong(String trangThai) {
        return TRANG_THAI_KET_THUC.contains(trangThai);
    }

    /** Chủ trì có thể giao xử lý hoặc duyệt bản đã trình. Thư ký có thể sửa và trình ngay khi được giao. */
    static String chuyen(String trangThai, boolean chuTri, String hanhDong) {
        if (trangThai == null || daXong(trangThai)) {
            if (chuTri && "GIAO".equals(hanhDong)) {
                return "CHO_TIEP_NHAN";
            }
            if (!chuTri && "TRINH".equals(hanhDong)) {
                return "CHO_DUYET";
            }
        } else if ("CHO_DUYET".equals(trangThai) && chuTri) {
            if ("DUYET".equals(hanhDong)) {
                return "DA_DUYET";
            }
            if ("TRA_LAI".equals(hanhDong)) {
                return "CAN_SUA";
            }
            if ("TU_CHOI".equals(hanhDong)) {
                return "TU_CHOI";
            }
        } else if (chuTri && "HUY".equals(hanhDong)) {
            return "HUY";
        } else if (!chuTri) {
            if ("CHO_TIEP_NHAN".equals(trangThai) && "NHAN".equals(hanhDong)) {
                return "DANG_XU_LY";
            }
            if (("CHO_TIEP_NHAN".equals(trangThai) || "DANG_XU_LY".equals(trangThai) || "CAN_SUA".equals(trangThai)) && "TRINH".equals(hanhDong)) {
                return "CHO_DUYET";
            }
        }
        throw new IllegalStateException(
                "Thao tác không phù hợp với vai trò hoặc trạng thái hiện tại");
    }
}
