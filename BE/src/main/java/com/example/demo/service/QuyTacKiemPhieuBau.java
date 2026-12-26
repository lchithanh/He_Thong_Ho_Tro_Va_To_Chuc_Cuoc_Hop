package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

import com.example.demo.dto.response.BauChonResponses.UngVien;

/** Xếp hạng theo số phiếu của một lượt bầu, độc lập với việc lưu kết quả. */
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

    /** Dùng điểm của suất cuối để tách người trúng, người bị loại và nhóm phải bầu phụ. */
    static KetQua tinh(List<UngVien> ungVien, int soSuat) {
        if (soSuat < 1 || soSuat > ungVien.size()) {
            throw new IllegalArgumentException("Số suất không hợp lệ");
        }
        if (!duSoUngVienCoPhieu(ungVien, soSuat)) {
            throw new IllegalArgumentException("Không đủ ứng viên có lượt chọn");
        }
        List<UngVien> xepHang = ungVien.stream()
                .sorted(Comparator.comparingInt((UngVien u) -> u.soLuotChon())
                        .reversed()
                        .thenComparing(UngVien::ungVienId))
                .toList();

        // Mã ứng viên chỉ dùng để sắp xếp hiển thị. Đồng phiếu ở ranh giới cuối có thể cần bầu phụ.
        int diemChot = xepHang.get(soSuat - 1).soLuotChon();
        int soHon = (int) xepHang.stream().filter(u -> u.soLuotChon() > diemChot).count();
        long soBang = xepHang.stream().filter(u -> u.soLuotChon() == diemChot).count();
        boolean canBauPhu = soHon + soBang > soSuat;
        List<UngVien> ketQuaTam = new ArrayList<>();
        for (UngVien ungVienHienTai : xepHang) {
            ketQuaTam.add(new UngVien(
                    ungVienHienTai.ungVienId(),
                    ungVienHienTai.hoTen(),
                    ungVienHienTai.soLuotChon(),
                    trangThaiUngVien(ungVienHienTai.soLuotChon(),
                    diemChot,
                    canBauPhu)));
        }
        List<UngVien> ketQua = Collections.unmodifiableList(ketQuaTam);
        return new KetQua(ketQua, canBauPhu ? soSuat - soHon : 0);
    }

    private static String trangThaiUngVien(int soPhieu, int diemChot, boolean canBauPhu) {
        if (soPhieu > diemChot) {
            return "DUOC_CHON";
        }
        if (soPhieu < diemChot) {
            return "LOAI";
        }
        return canBauPhu ? "DONG_PHIEU" : "DUOC_CHON";
    }
}
