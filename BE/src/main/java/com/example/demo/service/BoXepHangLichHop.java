package com.example.demo.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/** Tính gợi ý từ ảnh chụp dữ liệu lịch. Không thay thế bước kiểm tra/trình lịch chính thức. */
final class BoXepHangLichHop {
    private BoXepHangLichHop() {
    }

    record Phong(int id, String ten, int sucChua) {
    }

    record BanPhong(int id, LocalDateTime batDau, LocalDateTime ketThuc) {
    }

    record BanNguoi(int id, LocalDateTime batDau, LocalDateTime ketThuc) {
    }

    record GoiY(
            LocalDateTime batDau,
            LocalDateTime ketThuc,
            Integer phongId,
            String tenPhong,
            int soNguoiBan,
            int sucChua) {
    }

    /** Hai lịch nối tiếp tại cùng một thời điểm không chiếm trùng khoảng thời gian. */
    static boolean giaoNhau(
            LocalDateTime batDauA, LocalDateTime ketThucA,
            LocalDateTime batDauB, LocalDateTime ketThucB) {
        return batDauA.isBefore(ketThucB) && batDauB.isBefore(ketThucA);
    }

    static List<GoiY> xep(
            LocalDate ngay,
            int phut,
            LocalDateTime bayGio,
            boolean trucTuyen,
            int soNguoiDuKien,
            List<Phong> phong,
            List<BanPhong> banPhong,
            List<BanNguoi> banNguoi) {
        if (phut < 15 || phut > 480) {
            throw new IllegalArgumentException("Thời lượng không hợp lệ");
        }
        List<GoiY> ketQua = new ArrayList<>();
        var phongTheoSucChua = phong
                .stream()
                .filter(p -> p.sucChua() >= soNguoiDuKien)
                .sorted(Comparator.comparingInt(Phong::sucChua).thenComparingInt(Phong::id))
                .toList();
        for (int d = 0; d < 5; d++) {
            var n = ngay.plusDays(d);
            for (LocalDateTime b = n.atTime(8, 0); !b
                    .plusMinutes(phut)
                    .isAfter(n.atTime(17, 0)); b = b.plusMinutes(30)) {
                final LocalDateTime dau = b, cuoi = b.plusMinutes(phut);
                if (!dau.isAfter(bayGio)) {
                    continue;
                }
                int ban = (int) banNguoi
                        .stream()
                        .filter(l -> giaoNhau(dau, cuoi, l.batDau(), l.ketThuc()))
                        .map(BanNguoi::id)
                        .distinct()
                        .count();
                if (trucTuyen) {
                    ketQua.add(new GoiY(dau, cuoi, null, "Trực tuyến", ban, 0));
                } else {
                    phongTheoSucChua.stream()
                            .filter(
                                    p -> banPhong
                                            .stream()
                                            .noneMatch(
                                                    l -> l.id() == p.id()
                                                            && giaoNhau(
                                                                    dau,
                                                                    cuoi,
                                                                    l.batDau(),
                                                                    l.ketThuc())))
                            .findFirst()
                            .ifPresent(
                                    p -> ketQua
                                            .add(
                                                    new GoiY(
                                                            dau,
                                                            cuoi,
                                                            p.id(),
                                                            p.ten(),
                                                            ban,
                                                            p.sucChua())));
                }
            }
        }
        return ketQua
                .stream()
                .sorted(Comparator.comparingInt(GoiY::soNguoiBan).thenComparing(GoiY::batDau))
                .limit(10)
                .toList();
    }
}
