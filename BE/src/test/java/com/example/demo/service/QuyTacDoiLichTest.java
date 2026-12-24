package com.example.demo.service;

import com.example.demo.dto.response.LichHopResponses;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class QuyTacDoiLichTest {

    @Test
    void coTheDeXuatLichMoiKhiLichCuDaQuaGio() {
        var now = java.time.LocalDateTime.of(2026, 12, 16, 10, 0);
        var han = ThaoTacLichHop
                .chonHanPhanHoiDoiLich(now, now.minusHours(1), now.plusHours(2), null);
        assertTrue(han.isAfter(now));
        assertTrue(han.isBefore(now.plusHours(2)));
    }

    @Test
    void lichMoiChiChotKhiMoiNguoiDongY() {
        assertFalse(new LichHopResponses.TienDoDoiLich(5, 4, 1).isDuocChot());
        assertFalse(new LichHopResponses.TienDoDoiLich(5, 4, 0).isDuocChot());
        assertTrue(new LichHopResponses.TienDoDoiLich(5, 5, 0).isDuocChot());
        assertTrue(new LichHopResponses.TienDoDoiLich(0, 0, 0).isDuocChot());
    }

    @Test
    void chiGiuLichCuKhiConHanVaPhongSanSang() {
        var hop = new com.example.demo.entity.CuocHop();
        hop.setLoaiHinh("TRUC_TIEP");
        var lich = new com.example.demo.entity.LichHop();
        var phong = new com.example.demo.entity.PhongHop();
        var now = java.time.LocalDateTime.of(2026, 12, 20, 9, 0);
        lich.setTrangThai("DA_XAC_NHAN");
        lich.setThoiGianBatDau(now.plusHours(1));
        assertFalse(ThaoTacLichHop.coTheGiuLichCu(hop, lich, now));
        lich.setPhongHop(phong);
        phong.setTrangThai("BAO_TRI");
        assertFalse(ThaoTacLichHop.coTheGiuLichCu(hop, lich, now));
        phong.setTrangThai("NGUNG_SU_DUNG");
        assertFalse(ThaoTacLichHop.coTheGiuLichCu(hop, lich, now));
        phong.setTrangThai("SAN_SANG");
        assertTrue(ThaoTacLichHop.coTheGiuLichCu(hop, lich, now));
        assertFalse(ThaoTacLichHop.coTheGiuLichCu(hop, lich, now.plusHours(1)));
        lich.setTrangThai("THAY_THE");
        assertFalse(ThaoTacLichHop.coTheGiuLichCu(hop, lich, now));
    }

    @Test
    void lichTrucTuyenKhongCanPhongVatLy() {
        var hop = new com.example.demo.entity.CuocHop();
        hop.setLoaiHinh("TRUC_TUYEN");
        var lich = new com.example.demo.entity.LichHop();
        var now = java.time.LocalDateTime.of(2026, 12, 20, 9, 0);
        lich.setTrangThai("DA_XAC_NHAN");
        lich.setThoiGianBatDau(now.plusHours(1));
        assertTrue(ThaoTacLichHop.coTheGiuLichCu(hop, lich, now));
    }
}
