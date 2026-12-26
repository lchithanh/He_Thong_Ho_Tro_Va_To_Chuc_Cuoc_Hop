package com.example.demo.service;

import java.util.Objects;

/** Trạng thái đề nghị được suy ra từ sự kiện cuối cùng của lần trình đã bị từ chối. */
final class QuyTacMoLaiKeHoach {
    static final String DE_NGHI = "DE_NGHI_MO_LAI";
    static final String DONG_Y = "CHO_PHEP_MO_LAI";
    static final String TU_CHOI = "KHONG_DONG_Y_MO_LAI";

    private QuyTacMoLaiKeHoach() {
    }

    static String trangThai(String hanhDong) {
        if (DE_NGHI.equals(hanhDong)) {
            return "CHO_XU_LY";
        }
        if (DONG_Y.equals(hanhDong)) {
            return "DA_MO_LAI";
        }
        if (TU_CHOI.equals(hanhDong)) {
            return "KHONG_DONG_Y";
        }
        return "CHUA_DE_NGHI";
    }

    static boolean duocDeNghi(
            boolean hoSoDaDong,
            boolean laThuKy,
            boolean coNguoiQuyetDinh,
            String hanhDong) {
        return hoSoDaDong && laThuKy && coNguoiQuyetDinh && hanhDong == null;
    }

    /** Người từ chối hồ sơ chỉ được quyết định khi có đề nghị mở lại đang chờ. */
    static boolean duocXuLy(boolean hoSoDaDong, boolean laNguoiTuChoi, String hanhDong) {
        return hoSoDaDong && laNguoiTuChoi && DE_NGHI.equals(hanhDong);
    }

    /** Đối chiếu mã đề nghị đang hiển thị với yêu cầu hiện hành. */
    static boolean dungDeNghi(Integer deNghiHienTai, Integer deNghiDaXem) {
        return deNghiHienTai != null && Objects.equals(deNghiHienTai, deNghiDaXem);
    }
}
