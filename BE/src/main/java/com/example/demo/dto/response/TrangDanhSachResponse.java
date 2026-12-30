package com.example.demo.dto.response;

import java.util.List;
import java.util.Map;

/** Trang dữ liệu đã lọc. Trang bắt đầu từ 0. */
public record TrangDanhSachResponse<T>(List<T> danhSach, int trang, int coTrang,
        int tongSo, int tongToanBo, Map<String, Integer> thongKe) {
    public static <T> TrangDanhSachResponse<T> tu(List<T> danhSach, int trang, int coTrang,
            int tongToanBo, Map<String, Integer> thongKe) {
        int co = Math.max(1, Math.min(50, coTrang));
        int cuoi = danhSach.isEmpty() ? 0 : (danhSach.size() - 1) / co;
        int so = Math.max(0, Math.min(trang, cuoi));
        int dau = so * co;
        return new TrangDanhSachResponse<>(List.copyOf(danhSach.subList(dau, Math.min(dau + co, danhSach.size()))),
                so, co, danhSach.size(), tongToanBo, thongKe);
    }
}
