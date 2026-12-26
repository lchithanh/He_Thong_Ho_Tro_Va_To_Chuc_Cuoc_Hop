package com.example.demo.service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** Kiểm tra thời điểm đề xuất theo giờ Việt Nam và yêu cầu lý do khi còn dưới 72 giờ. */
public final class QuyTacThoiHanHop {
    private QuyTacThoiHanHop() {
    }

    public static LocalDateTime bayGio() {
        return LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh"));
    }

    public static boolean hopLe(List<LocalDateTime> gio, LocalDateTime now) {
        if (gio == null || gio.isEmpty()) {
            return false;
        }
        // Mốc đúng 72 giờ được chấp nhận. Chỉ một phương án sớm hơn cũng cần lý do.
        for (LocalDateTime thoiDiem : gio) {
            if (thoiDiem == null || thoiDiem.isBefore(now.plusDays(3))) {
                return false;
            }
        }
        return true;
    }

    public static String kiemTraGui(List<LocalDateTime> gio, String lyDo) {
        return kiemTraGui(gio, lyDo, bayGio());
    }

    /** Loại thời điểm đã qua trước khi xét ngoại lệ cho đề xuất dưới 72 giờ. */
    static String kiemTraGui(List<LocalDateTime> gio, String lyDo, LocalDateTime thoiDiemHienTai) {
        if (!tatCaTrongTuongLai(gio, thoiDiemHienTai)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chọn thời gian họp trong tương lai.");
        }
        if (hopLe(gio, thoiDiemHienTai)) {
            return null;
        }
        if (lyDo == null || lyDo.isBlank() || lyDo.strip().length() > 1000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Đề xuất dưới 72 giờ: nhập lý do (1–1000 ký tự).");
        }
        return lyDo.strip();
    }

    private static boolean tatCaTrongTuongLai(List<LocalDateTime> danhSach, LocalDateTime hienTai) {
        if (danhSach == null || danhSach.isEmpty()) {
            return false;
        }
        for (LocalDateTime thoiDiem : danhSach) {
            if (thoiDiem == null || !thoiDiem.isAfter(hienTai)) {
                return false;
            }
        }
        return true;
    }
}
