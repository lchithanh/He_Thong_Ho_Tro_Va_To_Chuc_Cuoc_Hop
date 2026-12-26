package com.example.demo.service;

final class QuyTacPhieuBau {
    private QuyTacPhieuBau() {
    }

    static boolean hopLe(String kieu, int toiDa, int daChon) {
        if (toiDa < 1 || daChon < 1 || daChon > toiDa) {
            return false;
        }
        // Phiếu chưa khai báo kiểu dùng quy tắc chọn đủ số lượng. Mọi kiểu đều phải qua kiểm tra giới hạn trên.
        return switch (kieu == null ? "EXACT_N" : kieu) {
        case "EXACT_N" -> daChon == toiDa;
        case "MAX_N", "FREE" -> true;
        default -> false;
        };
    }
}
