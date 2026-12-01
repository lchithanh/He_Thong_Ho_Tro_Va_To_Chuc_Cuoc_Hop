package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class QuyTacDuyetNhomVaDoiLichTest {

    @Test
    void hopThuongChuyenCapNeuCoNguoiNgoaiNhomHoacKhachNgoai() {
        String hopThuong = NhomThamDuCuocHopService.HOP_THUONG;
        assertFalse(NhomThamDuCuocHopService.canLanhDao(hopThuong, false, false));
        assertTrue(NhomThamDuCuocHopService.canLanhDao(hopThuong, false, true));
        assertTrue(NhomThamDuCuocHopService.canLanhDao(hopThuong, true, false));
        assertTrue(NhomThamDuCuocHopService.canLanhDao(
                NhomThamDuCuocHopService.CHU_TICH_CHU_TRI, false, false));
    }

    @Test
    void lichMoiChiChotKhiMoiNguoiDongY() {
        assertFalse(new LichHopService.TienDoDoiLich(5, 4, 1).isDuocChot());
        assertFalse(new LichHopService.TienDoDoiLich(5, 4, 0).isDuocChot());
        assertTrue(new LichHopService.TienDoDoiLich(5, 5, 0).isDuocChot());
        assertTrue(new LichHopService.TienDoDoiLich(0, 0, 0).isDuocChot());
    }
}
