package com.example.demo.service;

import java.text.Normalizer;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Locale;

final class LocDanhSachHoSo {
    private LocDanhSachHoSo() {}

    static String chuanHoa(String chuoi) {
        if (chuoi == null) return "";
        return Normalizer.normalize(chuoi.toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").replace('đ', 'd').trim();
    }

    static boolean khopTuKhoa(String chuoi, String tuKhoa) {
        return chuanHoa(chuoi).contains(chuanHoa(tuKhoa));
    }

    static boolean khopNgay(LocalDateTime thoiGian, LocalDate tuNgay, LocalDate denNgay) {
        if (tuNgay == null && denNgay == null) return true;
        if (thoiGian == null) return false;
        LocalDate ngay = thoiGian.toLocalDate();
        return (tuNgay == null || !ngay.isBefore(tuNgay)) && (denNgay == null || !ngay.isAfter(denNgay));
    }

    static String chuoi(Object giaTri) {
        return giaTri == null ? "" : giaTri.toString();
    }
}
