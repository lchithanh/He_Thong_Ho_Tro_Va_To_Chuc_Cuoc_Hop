package com.example.demo.service;

import java.util.Set;
import java.util.StringJoiner;

import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;

/** Quy tắc chung cho lời mời nội bộ. Phân loại tham dự dùng chung; không tự cấp quyền bỏ phiếu. */
final class QuyTacLoiMoiHop {
    static final String BAT_BUOC = "BAT_BUOC";
    static final String NAM_THONG_TIN = "NAM_THONG_TIN";
    static final String CHUA_PHAN_LOAI = "CHUA_PHAN_LOAI";
    static final Set<String> PHAN_HOI = Set.of("CHO_PHAN_HOI", "DA_XAC_NHAN", "TU_CHOI");

    private QuyTacLoiMoiHop() {
    }

    static boolean coTheMoiLai(ThanhVienCuocHop thanhVien) {
        return thanhVien != null
                && "THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop())
                && ("DA_HUY".equals(thanhVien.getTrangThaiMoi()) || "TU_CHOI".equals(thanhVien.getTrangThaiMoi()))
                && chuaDiemDanh(thanhVien);
    }

    static boolean chuaDiemDanh(ThanhVienCuocHop thanhVien) {
        return "CHUA_DIEM_DANH".equals(thanhVien.getTrangThaiThamDu())
                && thanhVien.getThoiGianDiemDanh() == null
                && thanhVien.getThoiGianTuDiemDanh() == null
                && thanhVien.getThoiGianDoiChieuDiemDanh() == null
                && thanhVien.getThoiGianRoiCuocHop() == null;
    }

    static boolean coThePhanHoi(ThanhVienCuocHop thanhVien) {
        return thanhVien != null
                && "THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop())
                && thanhVien.getTrangThaiMoi() != null
                && PHAN_HOI.contains(thanhVien.getTrangThaiMoi())
                && chuaDiemDanh(thanhVien);
    }

    /** Phân biệt từ chối ngay từ đầu với xin vắng sau khi đã nhận lời. */
    static String loaiPhanHoi(String truoc, boolean thamDu) {
        if (thamDu) {
            return "XAC_NHAN";
        } else if ("DA_XAC_NHAN".equals(truoc)) {
                return "XIN_VANG";
            } else {
                return "TU_CHOI";
            }
    }

    static boolean loaiHopLe(String loai) {
        return BAT_BUOC.equals(loai) || NAM_THONG_TIN.equals(loai);
    }

    static String banChupNguoiDung(com.example.demo.entity.NguoiDung nguoiDung) {
        StringJoiner ketQua = new StringJoiner(" · ");
        for (String giaTri :
                java.util.Arrays.asList(
                        nguoiDung.getHoTen(),
                        nguoiDung.getPhongBan() == null
                                ? null
                                : nguoiDung.getPhongBan().getTenPhongBan(),
                        nguoiDung.getChucVu())) {
            if (giaTri == null || giaTri.isBlank()) {
                continue;
            }
            ketQua.add(giaTri);
        }
        return ketQua.toString();
    }

    static String loaiThamDu(com.example.demo.entity.CuocHop cuocHop, ThanhVienCuocHop thanhVien) {
        if (!"THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop())) {
            return null;
        }
        if (loaiHopLe(thanhVien.getLoaiThamDu())) {
            return thanhVien.getLoaiThamDu();
        }
        NguoiDung nguoiDung = thanhVien.getNguoiDung();
        String loai;
        if (cuocHop == null || cuocHop.getDeXuat() == null || nguoiDung == null) {
            loai = null;
        } else {
            loai = cuocHop.getDeXuat().loaiThamDuDeXuat(nguoiDung.getNguoiDungId(), banChupNguoiDung(nguoiDung));
        }
        return loai == null ? CHUA_PHAN_LOAI : loai;
    }

    static String nhan(String loai) {
        if (BAT_BUOC.equals(loai)) {
            return "Bắt buộc tham dự";
        } else if (NAM_THONG_TIN.equals(loai)) {
                return "Tham dự để nắm thông tin";
            } else {
                return "Chưa phân loại tham dự";
            }
    }
}
