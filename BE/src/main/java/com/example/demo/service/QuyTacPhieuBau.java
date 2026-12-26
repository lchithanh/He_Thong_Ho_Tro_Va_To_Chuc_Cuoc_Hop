package com.example.demo.service;

/** Kiểm tra số ứng viên được chọn trên một phiếu theo kiểu bầu của vòng. */
final class QuyTacPhieuBau {
    private QuyTacPhieuBau() {
    }

    static boolean hopLe(String kieu, int toiDa, int daChon) {
        if (toiDa < 1 || daChon < 1 || daChon > toiDa) {
            return false;
        }
        // Các vòng cũ chưa lưu kiểu bầu áp dụng quy tắc chọn đủ số người.
        if (kieu == null || "EXACT_N".equals(kieu)) {
            return daChon == toiDa;
        }
        return "MAX_N".equals(kieu) || "FREE".equals(kieu);
    }
}
