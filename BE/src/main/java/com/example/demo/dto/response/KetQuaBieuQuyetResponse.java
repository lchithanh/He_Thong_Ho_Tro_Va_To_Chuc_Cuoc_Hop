package com.example.demo.dto.response;

import java.util.List;

public record KetQuaBieuQuyetResponse(
        Integer bieuQuyetId,
        String trangThai,
        long soNguoiDuocBieuQuyet,
        long tongSoPhieu,
        Integer luaChonThangId,
        boolean hoaPhieu,
        List<KetQuaLuaChon> luaChon,
        String ketQuaNghiQuyet,
        List<String> lyDoKhongDongY,
        String cheDoBieuQuyet,
        List<PhieuCongKhai> danhSachPhieuCongKhai,
        java.math.BigDecimal tyLeThamGiaToiThieu,
        boolean datTyLeThamGia) {
    public KetQuaBieuQuyetResponse(
            Integer bieuQuyetId,
            String trangThai,
            long soNguoiDuocBieuQuyet,
            long tongSoPhieu,
            Integer luaChonThangId,
            boolean hoaPhieu,
            List<KetQuaLuaChon> luaChon,
            String ketQuaNghiQuyet,
            List<String> lyDoKhongDongY,
            String cheDoBieuQuyet,
            List<PhieuCongKhai> danhSachPhieuCongKhai) {
        this(bieuQuyetId, trangThai, soNguoiDuocBieuQuyet, tongSoPhieu, luaChonThangId, hoaPhieu,
                luaChon,
                ketQuaNghiQuyet, lyDoKhongDongY, cheDoBieuQuyet, danhSachPhieuCongKhai, null, true);
    }

    public record PhieuCongKhai(String hoTen, Integer luaChonId) {
    }

    public record KetQuaLuaChon(
            Integer luaChonId,
            String noiDung,
            long soPhieu) {
    }
}
