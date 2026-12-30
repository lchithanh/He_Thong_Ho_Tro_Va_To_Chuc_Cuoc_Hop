package com.example.demo.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Objects;

import com.example.demo.dto.response.GhiChuCuocHopResponses.GhiChu;

/** Đánh số theo lần ghi nhận đầu tiên, giữ thứ tự và mã nguồn trong mỗi phần. */
public record PhanGhiChu(String tieuDe, List<GhiChu> cacMuc) {
    public static List<PhanGhiChu> phanChia(List<GhiChu> danhSach) {
        var theoChuDe = new LinkedHashMap<String, List<GhiChu>>();
        for (GhiChu muc : danhSach) {
            String ten = Objects.toString(muc.chuDe(), "").strip();
            theoChuDe.computeIfAbsent(ten, key -> new ArrayList<>()).add(muc);
        }

        List<PhanGhiChu> ketQua = new ArrayList<>();
        int soPhan = 0;
        for (var nhom : theoChuDe.entrySet()) {
            String ten = nhom.getKey();
            String tieuDe = ten.isEmpty() ? "Nội dung chung" : "Phần " + (++soPhan) + " – " + ten;
            ketQua.add(new PhanGhiChu(tieuDe, List.copyOf(nhom.getValue())));
        }
        return ketQua;
    }
}
