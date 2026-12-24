package com.example.demo.service;

import java.util.Comparator;
import java.util.List;
import com.example.demo.dto.response.BauChonResponses.UngVien;

/** Pure ranking policy; no database access or transaction boundary. */
final class QuyTacKiemPhieuBau {
    private QuyTacKiemPhieuBau() {
    }

    record KetQua(List<UngVien> ungVien, int soSuatConLai) {
    }

    static boolean duSoUngVienCoPhieu(List<UngVien> ungVien, int soSuat) {
        return soSuat > 0
                && ungVien
                        .stream()
                        .filter(u -> u.soLuotChon() != null && u.soLuotChon() > 0)
                        .count() >= soSuat;
    }

    static KetQua tinh(List<UngVien> ungVien, int soSuat) {
        if (soSuat < 1 || soSuat > ungVien.size()) {
            throw new IllegalArgumentException("Số suất không hợp lệ");
        }
        if (!duSoUngVienCoPhieu(ungVien, soSuat)) {
            throw new IllegalArgumentException("Không đủ ứng viên có lượt chọn");
        }
        var xepHang = ungVien
                .stream()
                .sorted(
                        Comparator
                                .comparingInt((UngVien u) -> u.soLuotChon())
                                .reversed()
                                .thenComparing(UngVien::ungVienId))
                .toList();
        int diemChot = xepHang.get(soSuat - 1).soLuotChon();
        int soHon = (int) xepHang.stream().filter(u -> u.soLuotChon() > diemChot).count();
        long soBang = xepHang.stream().filter(u -> u.soLuotChon() == diemChot).count();
        boolean canBauPhu = soHon + soBang > soSuat;
        return new KetQua(
                xepHang
                        .stream()
                        .map(
                                u -> new UngVien(
                                        u.ungVienId(),
                                        u.hoTen(),
                                        u.soLuotChon(),
                                        u.soLuotChon() > diemChot
                                                ? "DUOC_CHON"
                                                : u.soLuotChon() < diemChot
                                                        ? "LOAI"
                                                        : canBauPhu ? "DONG_PHIEU" : "DUOC_CHON"))
                        .toList(),
                canBauPhu ? soSuat - soHon : 0);
    }
}
