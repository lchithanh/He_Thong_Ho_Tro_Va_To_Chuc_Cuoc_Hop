package com.example.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public final class DongHoSoCuocHopResponses {
    private DongHoSoCuocHopResponses() {
    }

    public record DieuKien(String ma, String ten, boolean dat, String chiTiet) {
    }

    public record Moc(
            Integer id,
            String hanhDong,
            String nguoi,
            LocalDateTime thoiDiem,
            String ghiChu) {
    }

    public record TrangThaiHoSo(
            String trangThai,
            boolean duocDong,
            boolean duocMoLai,
            String phienKiemTra,
            List<DieuKien> dieuKien,
            List<Moc> lichSu) {
    }
}
