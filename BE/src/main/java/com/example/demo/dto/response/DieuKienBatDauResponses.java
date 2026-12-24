package com.example.demo.dto.response;

import com.example.demo.entity.LanGiamTyLeThamDu;
import java.time.LocalDateTime;
import java.util.List;

public final class DieuKienBatDauResponses {
    private DieuKienBatDauResponses() {
    }

    public record NguoiDieuHanh(
            Integer nguoiDungId,
            String hoTen,
            String vaiTro,
            boolean hoatDong,
            boolean daCoMat) {
    }

    public record NguoiThamDu(
            Integer id,
            boolean khachNgoai,
            String hoTen,
            String vaiTro,
            String trangThaiMoi,
            boolean hoatDong,
            boolean daCoMat,
            String loaiThamDu,
            boolean coTheDiemDanh) {
    }

    public record DieuKien(String ma, String ten, boolean dat, String chiTiet, boolean batBuoc) {
    }

    public record ThieuBatBuoc(Integer id, String hoTen, String trangThaiMoi) {
    }

    public record BaoCao(
            boolean duocBatDau,
            boolean duocDiemDanh,
            LocalDateTime moDiemDanhLuc,
            LocalDateTime batDauDuKien,
            LocalDateTime ketThucDuKien,
            List<NguoiDieuHanh> nguoiDieuHanh,
            List<String> canXuLy,
            List<String> canhBao,
            List<NguoiThamDu> danhSachThamDu,
            int tongMoi,
            int coMat,
            int tongTinhTyLe,
            int coMatTinhTyLe,
            int tyLeToiThieu,
            boolean datTyLe,
            boolean duocNgoaiLe,
            List<LanGiamTyLeThamDu> lichSuGiamTyLe,
            List<DieuKien> dieuKien,
            List<ThieuBatBuoc> thieuBatBuoc,
            boolean cheDoDemo,
            boolean batDauSom,
            List<String> canXacNhan,
            int gioiHanLyDo,
            LocalDateTime batDauThucTe) {
    }

    public record TongHopThamDu(
            int tongMoi,
            int coMatHienTai,
            int khachNgoai,
            int khachNgoaiCoMat) {
    }
}
