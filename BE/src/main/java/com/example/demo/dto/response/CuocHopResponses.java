package com.example.demo.dto.response;

import java.util.List;

public final class CuocHopResponses {
    private CuocHopResponses() {
    }

    public record LuaChonKeHoach(
            List<NguoiCoTheMoiResponse> nguoiChuTri,
            List<NguoiCoTheMoiResponse> lanhDaoDuyet,
            boolean canChonLanhDao,
            List<NguoiCoTheMoiResponse> thuKyCuocHop,
            boolean thuKyNhomCoDinh,
            String capDuyetCuoiNhom,
            Integer nguoiDuyetNhomId) {
    }

    public record PhienCanDong(
            Integer id,
            String loai,
            String ten,
            String quyenDong,
            String trangThai,
            String hanhDong) {
        public PhienCanDong(Integer id, String loai, String ten, String quyenDong) {
            this(id, loai, ten, quyenDong, null, null);
        }
    }

    public record BaoCaoKetThuc(
            boolean duocKetThuc,
            int tongMoi,
            int coMat,
            long soBieuQuyetDaDong,
            long soBieuQuyetNhap,
            List<PhienCanDong> phienCanDong,
            List<String> canhBao,
            TomTatHoSoKetThucResponses.SoLieu hoSoBanGiao) {
    }
}
