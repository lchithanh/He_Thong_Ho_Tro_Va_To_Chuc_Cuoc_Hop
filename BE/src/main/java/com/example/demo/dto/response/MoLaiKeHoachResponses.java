package com.example.demo.dto.response;

import java.time.LocalDateTime;

public final class MoLaiKeHoachResponses {
    private MoLaiKeHoachResponses() {
    }

    public record TrangThaiMoLai(
            String trangThai,
            Integer deNghiId,
            String nguoiDeNghi,
            String lyDoDeNghi,
            LocalDateTime thoiGianDeNghi,
            String nguoiQuyetDinh,
            String lyDoXuLy,
            LocalDateTime thoiGianXuLy,
            boolean duocDeNghi,
            boolean duocXuLy) {
    }

    public record HoSoChoMoLai(
            Integer cuocHopId,
            Integer yeuCauPheDuyetId,
            String tieuDe,
            TrangThaiMoLai moLai) {
    }
}
