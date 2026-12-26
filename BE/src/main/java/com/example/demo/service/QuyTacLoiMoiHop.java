package com.example.demo.service;

import java.util.Set;
import com.example.demo.entity.ThanhVienCuocHop;

/** Quy tắc chung cho lời mời nội bộ. Phân loại tham dự dùng chung; không tự cấp quyền bỏ phiếu. */
final class QuyTacLoiMoiHop {
    static final String BAT_BUOC = "BAT_BUOC";
    static final String NAM_THONG_TIN = "NAM_THONG_TIN";
    static final String CHUA_PHAN_LOAI = "CHUA_PHAN_LOAI";
    static final Set<String> PHAN_HOI = Set.of("CHO_PHAN_HOI", "DA_XAC_NHAN", "TU_CHOI");

    private QuyTacLoiMoiHop() {
    }

    static boolean coTheMoiLai(ThanhVienCuocHop tv) {
        return tv != null
                && "THAM_DU".equals(tv.getVaiTroTaiCuocHop())
                && ("DA_HUY".equals(tv.getTrangThaiMoi()) || "TU_CHOI".equals(tv.getTrangThaiMoi()))
                && chuaDiemDanh(tv);
    }

    static boolean chuaDiemDanh(ThanhVienCuocHop tv) {
        return "CHUA_DIEM_DANH".equals(tv.getTrangThaiThamDu())
                && tv.getThoiGianDiemDanh() == null
                && tv.getThoiGianTuDiemDanh() == null
                && tv.getThoiGianDoiChieuDiemDanh() == null
                && tv.getThoiGianRoiCuocHop() == null;
    }

    static boolean coThePhanHoi(ThanhVienCuocHop tv) {
        return tv != null
                && "THAM_DU".equals(tv.getVaiTroTaiCuocHop())
                && tv.getTrangThaiMoi() != null
                && PHAN_HOI.contains(tv.getTrangThaiMoi())
                && chuaDiemDanh(tv);
    }

    static String loaiPhanHoi(String truoc, boolean thamDu) {
        return thamDu ? "XAC_NHAN" : "DA_XAC_NHAN".equals(truoc) ? "XIN_VANG" : "TU_CHOI";
    }

    static boolean loaiHopLe(String loai) {
        return BAT_BUOC.equals(loai) || NAM_THONG_TIN.equals(loai);
    }

    static String banChupNguoiDung(com.example.demo.entity.NguoiDung nd) {
        return java.util.stream.Stream
                .of(
                        nd.getHoTen(),
                        nd.getPhongBan() == null ? null : nd.getPhongBan().getTenPhongBan(),
                        nd.getChucVu())
                .filter(v -> v != null && !v.isBlank())
                .collect(java.util.stream.Collectors.joining(" · "));
    }

    static String loaiThamDu(com.example.demo.entity.CuocHop hop, ThanhVienCuocHop tv) {
        if (!"THAM_DU".equals(tv.getVaiTroTaiCuocHop())) {
            return null;
        }
        if (loaiHopLe(tv.getLoaiThamDu())) {
            return tv.getLoaiThamDu();
        }
        var nd = tv.getNguoiDung();
        String loai = hop == null || hop.getDeXuat() == null || nd == null
                ? null
                : hop.getDeXuat().loaiThamDuDeXuat(nd.getNguoiDungId(), banChupNguoiDung(nd));
        return loai == null ? CHUA_PHAN_LOAI : loai;
    }

    static String nhan(String loai) {
        return BAT_BUOC.equals(loai)
                ? "Bắt buộc tham dự"
                : NAM_THONG_TIN.equals(loai)
                        ? "Tham dự để nắm thông tin"
                        : "Chưa phân loại tham dự";
    }
}
