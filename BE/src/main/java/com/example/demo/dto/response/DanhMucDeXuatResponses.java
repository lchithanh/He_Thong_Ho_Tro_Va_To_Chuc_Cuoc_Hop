package com.example.demo.dto.response;

import com.example.demo.dto.ThongTinBoSungDeXuatDto;
import java.util.List;

public final class DanhMucDeXuatResponses {
    private DanhMucDeXuatResponses() {
    }

    public record NoiDungDeXuatGoc(
            String tieuDe,
            String mucTieu,
            String noiDungDuKien,
            String loaiHinh,
            Integer thoiLuongDuKienPhut,
            String tenNguoiDeXuat,
            ThongTinBoSungDeXuatDto thongTinDeXuat) {
    }

    public record PhongBanDeXuat(Integer phongBanId, String tenPhongBan) {
    }

    public record NhanSuDeXuat(
            Integer nguoiDungId,
            String hoTen,
            Integer phongBanId,
            String tenPhongBan,
            String chucVu,
            String capNhanSu) {
    }

    public record PhongHopDeXuat(Integer phongHopId, String tenPhongHop, String viTri) {
    }

    public record DanhMucDeXuat(
            List<NhanSuDeXuat> nhanSu,
            List<PhongBanDeXuat> phongBan,
            List<PhongHopDeXuat> phongHop) {
    }
}
