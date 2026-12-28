package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;

class BoXepHangLichHopTest {
    private final LocalDate ngay = LocalDate.of(2026, 12, 9);

    private LocalDateTime gio(int h) {
        return ngay.atTime(h, 0);
    }

    @Test
    void gioLienTiepKhongTrung() {
        assertFalse(BoXepHangLichHop.giaoNhau(gio(8), gio(9), gio(9), gio(10)));
        assertTrue(BoXepHangLichHop.giaoNhau(gio(8), gio(10), gio(9), gio(11)));
    }

    @Test
    void sucChuaBaoGomKhachVaPhongDangBan() {
        var ds = BoXepHangLichHop
                .xep(
                        ngay,
                        60,
                        gio(7),
                        false,
                        12,
                        List
                                .of(
                                        new BoXepHangLichHop.Phong(1, "Nho", 10),
                                        new BoXepHangLichHop.Phong(2, "Vua", 12),
                                        new BoXepHangLichHop.Phong(3, "Lon", 20)),
                        List.of(new BoXepHangLichHop.BanPhong(2, gio(8), gio(9))),
                        List.of());
        assertEquals(3, ds.getFirst().phongId());
        assertEquals(
                2,
                ds
                        .stream()
                        .filter(k -> k.batDau().equals(gio(9)))
                        .findFirst()
                        .orElseThrow()
                        .phongId());
        assertTrue(ds.stream().allMatch(k -> k.sucChua() >= 12));
    }

    @Test
    void boQuaQuaKhuVaUuTienItNguoiBan() {
        var ds = BoXepHangLichHop
                .xep(
                        ngay,
                        60,
                        gio(8),
                        true,
                        5,
                        List.of(),
                        List.of(),
                        List
                                .of(
                                        new BoXepHangLichHop.BanNguoi(1, gio(8), gio(11)),
                                        new BoXepHangLichHop.BanNguoi(1, gio(9), gio(10))));
        assertTrue(ds.stream().allMatch(k -> k.batDau().isAfter(gio(8))));
        assertEquals(gio(11), ds.getFirst().batDau());
        assertEquals(0, ds.getFirst().soNguoiBan());
        assertNull(ds.getFirst().phongId());
    }

    @Test
    void khongCoPhongDuChoThiKhongGoiY() {
        assertTrue(
                BoXepHangLichHop
                        .xep(
                                ngay,
                                60,
                                gio(7),
                                false,
                                20,
                                List.of(new BoXepHangLichHop.Phong(1, "Nho", 5)),
                                List.of(),
                                List.of())
                        .isEmpty());
    }

    @Test
    void trungLichNhieuLanVanChiDemMotNguoiVaUuTienPhongCoMaNho() {
        List<BoXepHangLichHop.Phong> phong = List.of(
                new BoXepHangLichHop.Phong(8, "B", 12),
                new BoXepHangLichHop.Phong(3, "A", 12));
        List<BoXepHangLichHop.BanNguoi> lichBan = List.of(
                new BoXepHangLichHop.BanNguoi(7, gio(8), ngay.plusDays(6).atStartOfDay()),
                new BoXepHangLichHop.BanNguoi(7, gio(8), gio(10)));

        List<BoXepHangLichHop.GoiY> goiY =
                BoXepHangLichHop.xep(ngay, 60, gio(7), false, 12, phong, List.of(), lichBan);

        assertEquals(10, goiY.size());
        assertEquals(gio(8), goiY.getFirst().batDau());
        for (BoXepHangLichHop.GoiY muc : goiY) {
            assertEquals(1, muc.soNguoiBan());
            assertEquals(3, muc.phongId());
        }
        assertEquals(8, phong.getFirst().id());
        assertThrows(UnsupportedOperationException.class, goiY::clear);
    }
}
