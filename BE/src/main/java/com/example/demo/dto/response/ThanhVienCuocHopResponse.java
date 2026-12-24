package com.example.demo.dto.response;

import java.time.LocalDateTime;

public record ThanhVienCuocHopResponse(
        Integer nguoiDungId,
        String hoTen,
        String chucVu,
        String tenPhongBan,
        String vaiTroTaiCuocHop,
        String trangThaiMoi,
        String trangThaiThamDu,
        LocalDateTime thoiGianDiemDanh,
        LocalDateTime thoiGianRoiCuocHop,
        LocalDateTime thoiGianTuDiemDanh,
        LocalDateTime thoiGianDoiChieuDiemDanh,
        LocalDateTime ngayMoi,
        boolean trungLich,
        String loaiThamDu,
        String loaiPhanHoi,
        String lyDoPhanHoi,
        LocalDateTime thoiGianPhanHoi,
        int phienBanLoiMoi,
        boolean coTheMoiLai) {
    public ThanhVienCuocHopResponse(
            Integer nguoiDungId,
            String hoTen,
            String chucVu,
            String tenPhongBan,
            String vaiTroTaiCuocHop,
            String trangThaiMoi,
            String trangThaiThamDu,
            LocalDateTime thoiGianDiemDanh,
            LocalDateTime thoiGianRoiCuocHop,
            LocalDateTime thoiGianTuDiemDanh,
            LocalDateTime thoiGianDoiChieuDiemDanh,
            LocalDateTime ngayMoi,
            boolean trungLich) {
        this(nguoiDungId, hoTen, chucVu, tenPhongBan, vaiTroTaiCuocHop, trangThaiMoi,
                trangThaiThamDu,
                thoiGianDiemDanh, thoiGianRoiCuocHop, thoiGianTuDiemDanh, thoiGianDoiChieuDiemDanh,
                ngayMoi, trungLich, null, null, null, null, 0, false);
    }
}
