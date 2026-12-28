package com.example.demo.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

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
        List<Phong> phongTheoSucChua = locPhongDuSucChua(phong, soNguoiDuKien);
        for (int d = 0; d < 5; d++) {
            LocalDate n = ngay.plusDays(d);
            for (LocalDateTime b = n.atTime(8, 0); !b
                    .plusMinutes(phut)
                    .isAfter(n.atTime(17, 0)); b = b.plusMinutes(30)) {
                final LocalDateTime dau = b, cuoi = b.plusMinutes(phut);
                if (!dau.isAfter(bayGio)) {
                    continue;
                }
                int ban = (int) demNguoiBan(banNguoi, dau, cuoi);
                if (trucTuyen) {
                    ketQua.add(new GoiY(dau, cuoi, null, "Trực tuyến", ban, 0));
                } else {
                    themPhongTrongDauTien(phongTheoSucChua, banPhong, dau, cuoi, ketQua, ban);
                }
            }
        }
        return layMuoiGoiYTotNhat(ketQua);
    }

    private static List<Phong> locPhongDuSucChua(List<Phong> phong, int soNguoiDuKien) {
        List<Phong> daSapXep = new ArrayList<>();
        for (Phong mucPhong : phong) {
            if (mucPhong.sucChua() < soNguoiDuKien) {
                continue;
            }
            daSapXep.add(mucPhong);
        }
        daSapXep.sort(Comparator.comparingInt(Phong::sucChua).thenComparingInt(Phong::id));
        return Collections.unmodifiableList(daSapXep);
    }

    private static long demNguoiBan(
            List<BanNguoi> banNguoi, LocalDateTime dau, LocalDateTime cuoi) {
        Set<Integer> daGap = new HashSet<>();
        long soLuong = 0;
        for (BanNguoi lichBan : banNguoi) {
            if (!giaoNhau(dau, cuoi, lichBan.batDau(), lichBan.ketThuc())) {
                continue;
            }
            Integer ma = lichBan.id();
            if (!daGap.add(ma)) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private static void themPhongTrongDauTien(
            List<Phong> phongTheoSucChua,
            List<BanPhong> banPhong,
            LocalDateTime dau,
            LocalDateTime cuoi,
            List<GoiY> ketQua,
            int ban) {
        for (Phong phong : phongTheoSucChua) {
            if (!phongConTrong(banPhong, phong, dau, cuoi)) {
                continue;
            }
            ketQua.add(new GoiY(dau, cuoi, phong.id(), phong.ten(), ban, phong.sucChua()));
            break;
        }
    }

    private static boolean phongConTrong(
            List<BanPhong> banPhong, Phong phong, LocalDateTime dau, LocalDateTime cuoi) {
        for (BanPhong lichPhong : banPhong) {
            if (lichPhong.id() == phong.id()
                    && giaoNhau(dau, cuoi, lichPhong.batDau(), lichPhong.ketThuc())) {
                return false;
            }
        }
        return true;
    }

    private static List<GoiY> layMuoiGoiYTotNhat(List<GoiY> ketQua) {
        List<GoiY> daSapXep = new ArrayList<>(ketQua);
        daSapXep.sort(Comparator.comparingInt(GoiY::soNguoiBan).thenComparing(GoiY::batDau));
        int gioiHan = Math.min(10, daSapXep.size());
        return Collections.unmodifiableList(daSapXep.subList(0, gioiHan));
    }
}
