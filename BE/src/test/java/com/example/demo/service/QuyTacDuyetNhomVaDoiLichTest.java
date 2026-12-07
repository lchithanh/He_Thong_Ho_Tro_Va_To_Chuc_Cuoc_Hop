package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class QuyTacDuyetNhomVaDoiLichTest {

    @Test
    void moduleNhomKhongConDuocSuDung() {
        var service = new NhomThamDuCuocHopService();
        assertFalse(service.laDeXuatTuNhom(1));
        assertTrue(service.layThanhVienDaChon(1).isEmpty());
        assertTrue(service.duocMoiKhachNgoai(service.layTuyenDuyet(1), "guest@example.com"));
    }

    @Test
    void lichMoiChiChotKhiMoiNguoiDongY() {
        assertFalse(new LichHopService.TienDoDoiLich(5, 4, 1).isDuocChot());
        assertFalse(new LichHopService.TienDoDoiLich(5, 4, 0).isDuocChot());
        assertTrue(new LichHopService.TienDoDoiLich(5, 5, 0).isDuocChot());
        assertTrue(new LichHopService.TienDoDoiLich(0, 0, 0).isDuocChot());
    }
}
