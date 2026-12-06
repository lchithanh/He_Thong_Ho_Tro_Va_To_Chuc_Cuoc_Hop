package com.example.demo.service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class QuyTacThoiHanHop {
    private QuyTacThoiHanHop() {}
    public static LocalDateTime bayGio() {
        return LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh"));
    }
    public static boolean hopLe(List<LocalDateTime> gio, LocalDateTime now) {
        return gio != null && !gio.isEmpty() && gio.stream().allMatch(g -> g != null && !g.isBefore(now.plusDays(3)));
    }
    public static void kiemTraGui(List<LocalDateTime> gio) {
        if (!hopLe(gio, bayGio())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Vui lòng chọn thời gian họp dự kiến cách thời điểm gửi đề xuất ít nhất 3 ngày (72 giờ).");
    }
}
