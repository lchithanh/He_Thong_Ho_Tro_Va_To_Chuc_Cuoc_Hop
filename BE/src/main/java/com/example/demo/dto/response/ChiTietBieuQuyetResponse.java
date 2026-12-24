package com.example.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record ChiTietBieuQuyetResponse(
        Integer bieuQuyetId,
        String tieuDe,
        String noiDung,
        String cheDoBieuQuyet,
        String trangThai,
        LocalDateTime thoiGianBatDau,
        LocalDateTime thoiGianKetThuc,
        Integer nghiQuyetId,
        Integer taiLieuNghiQuyetId,
        List<LuaChonResponse> luaChon,
        String phuongThuc,
        List<Integer> nguoiDuocBieuQuyetIds,
        Integer thoiLuongPhut,
        boolean choPhepSuaPhieu,
        java.math.BigDecimal tyLeThamGiaToiThieu) {
    public record LuaChonResponse(
            Integer luaChonId,
            String noiDung) {
    }
}
