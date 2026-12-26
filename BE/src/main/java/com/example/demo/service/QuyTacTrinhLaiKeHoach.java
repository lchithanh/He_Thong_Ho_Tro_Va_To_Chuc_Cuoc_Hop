package com.example.demo.service;

import java.util.Objects;

/** Kiểm tra lần trình đang chỉnh sửa trước khi tạo yêu cầu mới. */
final class QuyTacTrinhLaiKeHoach {
    enum KetQua {
        HOP_LE, SAI_LAN_TRINH, THIEU_GIAI_TRINH
    }

    private QuyTacTrinhLaiKeHoach() {
    }

    /** Kiểm tra lần trình người dùng đã xem còn là lần mới nhất trước khi nhận chỉnh sửa. */
    static KetQua kiemTra(Integer idMoiNhat, Integer idDaXem, boolean biTraLai, String ghiChu) {
        boolean canDoiChieuLanTrinh = biTraLai || idDaXem != null;
        if (canDoiChieuLanTrinh && !Objects.equals(idMoiNhat, idDaXem)) {
            return KetQua.SAI_LAN_TRINH;
        }
        if (biTraLai && (ghiChu == null || ghiChu.isBlank())) {
            return KetQua.THIEU_GIAI_TRINH;
        }
        return KetQua.HOP_LE;
    }
}
