package com.example.demo.dto.response;

import java.time.LocalDateTime;

public record LoiMoiChoPhanHoiResponse(
        Integer cuocHopId,
        String maCuocHop,
        String tieuDe,
        LocalDateTime thoiGianBatDau,
        LocalDateTime thoiGianKetThuc,
        String tenPhongHop,
        String loaiHinh,
        String tenNguoiChuTri,
        String mucTieu,
        String noiDungDuKien,
        LocalDateTime ngayMoi,
        String loaiThamDu) {
    public LoiMoiChoPhanHoiResponse(
            Integer cuocHopId,
            String maCuocHop,
            String tieuDe,
            LocalDateTime thoiGianBatDau,
            LocalDateTime thoiGianKetThuc,
            String tenPhongHop,
            String loaiHinh,
            String tenNguoiChuTri,
            String mucTieu,
            String noiDungDuKien,
            LocalDateTime ngayMoi) {
        this(cuocHopId, maCuocHop, tieuDe, thoiGianBatDau, thoiGianKetThuc, tenPhongHop, loaiHinh,
                tenNguoiChuTri, mucTieu, noiDungDuKien, ngayMoi, null);
    }
}
