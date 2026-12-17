package com.example.demo.service;

final class QuyTacNghiSu {
    static final String CHUA = "CHUA_THUC_HIEN";
    static final String DANG = "DANG_THUC_HIEN";
    static final String XONG = "DA_HOAN_THANH";
    static final String HOAN = "TAM_HOAN";
    static final String BO = "KHONG_THUC_HIEN";

    private QuyTacNghiSu() {}

    static boolean chuyenHopLe(String tu, String den, boolean dangHop, boolean coMucDangThaoLuan) {
        if (tu == null || den == null) return false;
        return switch (den) {
            case DANG -> dangHop && !coMucDangThaoLuan && (CHUA.equals(tu) || HOAN.equals(tu));
            case XONG -> dangHop && DANG.equals(tu);
            case HOAN -> dangHop && (DANG.equals(tu) || CHUA.equals(tu));
            case BO -> CHUA.equals(tu) || HOAN.equals(tu) || dangHop && DANG.equals(tu);
            default -> false;
        };
    }

    static boolean canGhiNhan(String den) {
        return XONG.equals(den) || HOAN.equals(den) || BO.equals(den);
    }

    static String tenTrangThai(String ma) {
        return switch (ma) {
            case CHUA -> "Chưa thực hiện";
            case DANG -> "Đang thảo luận";
            case XONG -> "Đã thảo luận xong";
            case HOAN -> "Tạm hoãn";
            case BO -> "Không thực hiện";
            default -> "Chưa xác định";
        };
    }
}
