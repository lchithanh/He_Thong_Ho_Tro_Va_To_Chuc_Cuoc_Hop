package com.example.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public final class LichHopResponses {
    private LichHopResponses() {
    }

    public record LuaChonPhongHop(
            Integer phongHopId,
            String tenPhongHop,
            String viTri,
            Integer sucChua,
            String moTa,
            String trangThai,
            Boolean trungLich) {
    }

    public record LichBanPhong(
            Integer phongHopId,
            String tenPhongHop,
            LocalDateTime batDau,
            LocalDateTime ketThuc,
            boolean lichCuaHoSo) {
    }

    public record GoiYLich(
            LocalDateTime batDau,
            LocalDateTime ketThuc,
            Integer phongHopId,
            String tenPhongHop,
            int soNguoiBan,
            int sucChua,
            int soNguoiNoiBo,
            int soKhachNgoai) {
    }

    public record ChiTietLichCalendar(
            LichHopResponse lich,
            LuaChonPhongHop phong,
            String mucTieu,
            String noiDungDuKien,
            Integer yeuCauPheDuyetId,
            String ghiChuTrinh,
            boolean duocXacNhan,
            boolean duocXemThanhVien,
            boolean duocHuyLich,
            boolean duocHuyCuocHop,
            boolean duocGiuLichCu,
            boolean duocSuaLich,
            boolean duocDoiLich,
            String loaiHinh,
            boolean duocDeXuatLaiDoiLich) {
        public ChiTietLichCalendar(
                LichHopResponse lich,
                LuaChonPhongHop phong,
                String mucTieu,
                String noiDungDuKien,
                Integer yeuCauPheDuyetId,
                String ghiChuTrinh,
                boolean duocXacNhan,
                boolean duocXemThanhVien,
                boolean duocHuyLich,
                boolean duocHuyCuocHop,
                boolean duocGiuLichCu,
                boolean duocSuaLich,
                boolean duocDoiLich,
                String loaiHinh) {
            this(lich, phong, mucTieu, noiDungDuKien, yeuCauPheDuyetId, ghiChuTrinh, duocXacNhan,
                    duocXemThanhVien, duocHuyLich, duocHuyCuocHop, duocGiuLichCu, duocSuaLich,
                    duocDoiLich, loaiHinh, false);
        }
    }

    public record LoiMoiDoiLich(
            Integer lichHopId,
            Integer cuocHopId,
            String tieuDe,
            LocalDateTime batDauCu,
            LocalDateTime ketThucCu,
            LocalDateTime batDauMoi,
            LocalDateTime ketThucMoi,
            String lyDo,
            Boolean dongY,
            boolean conHan,
            String tenPhongCu,
            String tenPhongMoi,
            LocalDateTime hanPhanHoi,
            boolean batBuoc,
            boolean laChuTri) {
    }

    public record NhatKyDoiLich(
            Integer lichHopId,
            Integer cuocHopId,
            String tieuDe,
            LocalDateTime batDauCu,
            LocalDateTime ketThucCu,
            String tenPhongCu,
            LocalDateTime batDauMoi,
            LocalDateTime ketThucMoi,
            String tenPhongMoi,
            String ketQua,
            LocalDateTime thoiDiemXuLy,
            String nguoiXuLy,
            String ghiChu,
            Boolean batBuoc) {
    }

    public record TienDoDoiLich(int tong, int dongY, int tuChoi) {
        public boolean isDuocChot() {
            return dongY == tong && tuChoi == 0;
        }
    }

    public record PhanHoiDoiLich(
            Integer nguoiDungId,
            Integer khachMoiCuocHopId,
            String hoTen,
            Boolean dongY) {
    }

    public record DoiLichCanXuLy(
            Integer lichHopId,
            Integer cuocHopId,
            String tieuDe,
            LocalDateTime hanPhanHoi,
            boolean duocChot,
            int tong,
            int dongY,
            int tuChoi,
            String lyDo,
            LocalDateTime batDauCu,
            LocalDateTime ketThucCu,
            String tenPhongCu,
            LocalDateTime batDauMoi,
            LocalDateTime ketThucMoi,
            String tenPhongMoi) {
    }

    public record TrangThaiGuiEmailDoiLich(
            List<TrangThaiEmailDoiLichResponses.KetQua> email,
            boolean duocGuiLai) {
    }

    public record TienDoDoiLichResponse(
            int tong,
            int dongY,
            int tuChoi,
            boolean duocChot,
            LocalDateTime hanPhanHoi,
            boolean conHan,
            List<PhanHoiDoiLich> phanHoiBatBuoc,
            List<PhanHoiDoiLich> chiThongBao) {
    }
}
