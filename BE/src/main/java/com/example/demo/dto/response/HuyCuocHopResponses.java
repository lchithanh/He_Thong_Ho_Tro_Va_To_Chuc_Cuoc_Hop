package com.example.demo.dto.response;

public final class HuyCuocHopResponses {
    private HuyCuocHopResponses() {
    }

    public record TrangThaiDeNghiHuy(
            String trangThai,
            Integer deNghiId,
            Integer lichHopId,
            String nguoiDeNghi,
            String lyDo,
            String nguoiXuLy,
            String yKien,
            boolean duocDeNghi,
            boolean duocQuyetDinh,
            boolean duocRut) {
    }

    public record HoSoDeNghiHuy(Integer cuocHopId, String tieuDe, TrangThaiDeNghiHuy deNghi) {
    }
}
