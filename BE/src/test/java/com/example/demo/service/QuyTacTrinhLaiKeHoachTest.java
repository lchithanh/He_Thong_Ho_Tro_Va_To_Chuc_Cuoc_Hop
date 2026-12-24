package com.example.demo.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static com.example.demo.service.QuyTacTrinhLaiKeHoach.KetQua.*;

class QuyTacTrinhLaiKeHoachTest {
    @Test
    void trinhLanDauVanHopLe() {
        assertEquals(HOP_LE, QuyTacTrinhLaiKeHoach.kiemTra(null, null, false, null));
    }

    @Test
    void trinhLaiCanDocDungYeuCau() {
        assertEquals(SAI_LAN_TRINH, QuyTacTrinhLaiKeHoach.kiemTra(3, 2, true, "Đã sửa"));
        assertEquals(SAI_LAN_TRINH, QuyTacTrinhLaiKeHoach.kiemTra(3, null, true, "Đã sửa"));
    }

    @Test
    void khongChoGiaiTrinhRong() {
        assertEquals(THIEU_GIAI_TRINH, QuyTacTrinhLaiKeHoach.kiemTra(3, 3, true, "  "));
        assertEquals(THIEU_GIAI_TRINH, QuyTacTrinhLaiKeHoach.kiemTra(3, 3, true, null));
    }

    @Test
    void trinhLaiDungYeuCauVaGiaiTrinh() {
        assertEquals(HOP_LE, QuyTacTrinhLaiKeHoach.kiemTra(3, 3, true, "Đã bổ sung tài liệu"));
    }

    @Test
    void capNhatThongThuongVanTuongThich() {
        assertEquals(HOP_LE, QuyTacTrinhLaiKeHoach.kiemTra(3, null, false, null));
        assertEquals(SAI_LAN_TRINH, QuyTacTrinhLaiKeHoach.kiemTra(3, 2, false, null));
    }
}
