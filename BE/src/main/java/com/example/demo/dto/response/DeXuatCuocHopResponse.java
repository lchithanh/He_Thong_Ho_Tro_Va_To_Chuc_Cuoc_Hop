package com.example.demo.dto.response;

import java.time.LocalDateTime;

import com.example.demo.dto.ThongTinBoSungDeXuatDto;
import com.example.demo.service.ThongTinThuMoiDaDuyet;

public record DeXuatCuocHopResponse(
        Integer cuocHopId,
        String maCuocHop,
        String tieuDe,
        String mucTieu,
        String noiDungDuKien,
        Integer thoiLuongDuKienPhut,
        ThongTinBoSungDeXuatDto thongTinDeXuat,
        String loaiHinh,
        String phamViCuocHop,
        Integer phongBanChuTriId,
        String tenPhongBanChuTri,
        Integer nguoiDeXuatId,
        String tenNguoiDeXuat,
        Integer nguoiChuTriId,
        String trangThai,
        String buocXuLyHienTai,
        LocalDateTime ngayTao,
        Boolean coKhachMoiBenNgoai,
        PhanHoiKeHoach phanHoiKeHoach,
        Integer thuKyCuocHopId,
        Integer yeuCauBanGiaoId,
        boolean duocLapKeHoach,
        boolean duocToChuc,
        boolean daHoanTatHoSo,
        String trangThaiBienBan,
        String trangThaiKetLuan,
        String vaiTroNguoiDeXuat,
        Integer yeuCauChoGuiCapTrenId,
        Integer nguoiDangXuLyId,
        String tenNguoiDangXuLy,
        Integer lichHopIdKeHoachDaDuyet,
        String tenNguoiChuTri,
        String tenThuKyCuocHop,
        LocalDateTime thoiGianBatDauThucTe,
        LocalDateTime thoiGianKetThucThucTe,
        boolean coLichDaXacNhan,
        boolean choXuLyDoiLich,
        boolean duocHuyCuocHop,
        String lyDoHuyCuocHop,
        LocalDateTime thoiGianDongYChuyenCap,
        LocalDateTime thoiGianChuyenCap,
        String lyDoGuiMuon,
        Integer tyLeThamDuToiThieu,
        Integer tongMoiKhiBatDau,
        Integer coMatKhiBatDau,
        String lyDoBatDauThieu,
        Integer nguoiBatDauId,
        ThongTinThuMoiDaDuyet.DuLieu thongTinThuMoi,
        boolean duocQuanLyHoSo) {
    public record PhanHoiKeHoach(
            Integer yeuCauPheDuyetId,
            String trangThai,
            String lyDo,
            String nguoiXuLy,
            LocalDateTime thoiGian) {
    }
}
