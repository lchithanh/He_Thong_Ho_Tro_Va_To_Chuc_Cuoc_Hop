package com.example.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public final class KhachNgoaiCuocHopResponses {
    private KhachNgoaiCuocHopResponses() {
    }

    public record LoiMoiKhach(
            String hoTen,
            String tieuDe,
            String noiDung,
            String chuTri,
            String loaiHinh,
            String diaDiem,
            String duongDanHop,
            LocalDateTime batDau,
            LocalDateTime ketThuc,
            String trangThaiLich,
            String trangThaiMoi,
            boolean duocPhanHoi,
            boolean nhanDoiLich,
            String loaiKhach,
            String maCuocHop,
            String mucTieu,
            LocalDateTime batDauDeXuat,
            LocalDateTime ketThucDeXuat,
            Integer lichDoiId,
            String lyDoDoiLich,
            LocalDateTime hanPhanHoiDoiLich,
            Boolean dongYLichMoi,
            boolean duocPhanHoiLichMoi,
            ThuMoiCongBo thuMoi,
            List<TaiLieuCongBo> taiLieu,
            List<LienKetLoiMoiKhachResponses.CapNhat> lichSu) {
    }

    public record ThuMoiCongBo(String tieuDe, String noiDung, String tenTep, String kieuTep) {
    }

    public record TaiLieuCongBo(
            Integer taiLieuId,
            String tenTaiLieu,
            String dinhDang,
            String nhom) {
    }

    public record TepCongBo(String kieuTep, byte[] noiDung) {
    }

    public record TepCoTheChiaSe(Integer taiLieuId, String tenTaiLieu, boolean daChiaSe) {
    }
}
