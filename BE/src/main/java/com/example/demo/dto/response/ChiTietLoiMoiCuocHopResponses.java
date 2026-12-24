package com.example.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public final class ChiTietLoiMoiCuocHopResponses {
    private ChiTietLoiMoiCuocHopResponses() {
    }

    public record TomTat(
            Integer cuocHopId,
            String maCuocHop,
            String tieuDe,
            String trangThaiMoi,
            LocalDateTime ngayMoi,
            LocalDateTime thoiGianBatDau,
            LocalDateTime thoiGianKetThuc,
            String tenPhongHop,
            String loaiHinh,
            String tenNguoiChuTri,
            boolean coTheXemChiTiet,
            String tenNhom,
            String trangThaiCuocHop,
            String trangThaiLich,
            String lyDoHuyLich,
            boolean coThePhanHoi,
            String loaiThamDu,
            String loaiPhanHoi,
            String lyDoPhanHoi,
            LocalDateTime thoiGianPhanHoi,
            int phienBanLoiMoi) {
    }

    public record Tep(Integer taiLieuId, String ten, String dinhDang, String duongDan) {
    }

    public record ChiTiet(
            TomTat loiMoi,
            String phamVi,
            String tenNguoiDeXuat,
            String phongBanChuTri,
            String tenThuKyCuocHop,
            String mucTieu,
            String noiDungDuKien,
            boolean dangChoDoiLich,
            List<Tep> deXuat,
            List<Tep> keHoach) {
    }
}
