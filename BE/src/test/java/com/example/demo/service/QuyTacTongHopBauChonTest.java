package com.example.demo.service;

import com.example.demo.dto.response.BauChonResponses.NguoiTrungVong;
import com.example.demo.dto.response.BauChonResponses.Vong;
import com.example.demo.dto.response.BauChonResponses.UngVien;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class QuyTacTongHopBauChonTest {
    private UngVien u(int id, int count, String status) {
        return new UngVien(id, "Ứng viên " + id, count, status);
    }

    private QuyTacTongHopBauChon.Luot l(
            int id,
            Integer prev,
            int stage,
            int seats,
            String status,
            UngVien... candidates) {
        return new QuyTacTongHopBauChon.Luot(
                new Vong(id, 1, prev, stage, 1, seats, status, "EXACT_N", null),
                List.of(candidates));
    }

    private List<Integer> ids(List<NguoiTrungVong> ds) {
        return ds.stream().map(NguoiTrungVong::ungVienId).toList();
    }

    @Test
    void haiLanPhanDinhLichSuBiGhiDeVaVongKeTiep() {
        var goc = l(
                10,
                null,
                1,
                2,
                "DA_CHOT",
                u(1, 5, "DUOC_CHON"),
                u(2, 3, "DUOC_CHON"),
                u(3, 3, "LOAI"));
        var phu1 = l(11, 10, 1, 1, "DA_CHOT", u(2, 2, "DUOC_CHON"), u(3, 2, "LOAI"));
        var phu2 = l(12, 11, 1, 1, "DA_CHOT", u(2, 2, "DUOC_CHON"), u(3, 1, "LOAI"));
        var v2 = l(13, 10, 2, 1, "DA_CHOT", u(1, 1, "LOAI"), u(2, 3, "DUOC_CHON"));
        var k = QuyTacTongHopBauChon.tongHop(List.of(goc, phu1, phu2, v2), 2);
        assertTrue(k.daHoanTat());
        assertEquals(List.of(1, 2), ids(k.cacVong().get(0).nguoiDuocChon()));
        assertEquals(List.of(2), ids(k.ketQuaCuoi()));
        assertEquals(12, k.cacVong().get(0).nguoiDuocChon().get(1).vongXacDinhId());
        assertEquals("DONG_PHIEU", QuyTacTongHopBauChon.ketQuaLuot(goc).ungVien().get(1).ketQua());
    }

    @Test
    void chuaPhanDinhXongKhongCoKetQuaCuoi() {
        var goc = l(1, null, 1, 2, "CHO_PHAN_DINH", u(1, 5, null), u(2, 3, null), u(3, 3, null));
        var phu = l(2, 1, 1, 1, "NHAP", u(2, 0, null), u(3, 0, null));
        var k = QuyTacTongHopBauChon.tongHop(List.of(goc, phu), 1);
        assertFalse(k.daHoanTat());
        assertNull(k.loi());
        assertEquals(List.of(1), ids(k.cacVong().get(0).nguoiDuocChon()));
        assertTrue(k.ketQuaCuoi().isEmpty());
    }

    @Test
    void dungCuocBauSauVongMot() {
        var goc = l(1, null, 1, 2, "DA_CHOT", u(1, 4, null), u(2, 3, null), u(3, 1, null));
        var v2 = l(2, 1, 2, 1, "DA_HUY", u(1, 1, null), u(2, 0, null));
        var k = QuyTacTongHopBauChon.tongHop(List.of(goc, v2), 2);
        assertFalse(k.daHoanTat());
        assertNull(k.loi());
        assertTrue(k.ketQuaCuoi().isEmpty());
        assertEquals("DA_HUY", k.cacVong().get(1).trangThai());
    }

    @Test
    void saiUngVienBauPhuKhongCongBo() {
        var goc = l(1, null, 1, 1, "CHO_PHAN_DINH", u(1, 2, null), u(2, 2, null));
        var phu = l(2, 1, 1, 1, "DA_CHOT", u(1, 2, null), u(3, 1, null));
        var k = QuyTacTongHopBauChon.tongHop(List.of(goc, phu), 1);
        assertFalse(k.daHoanTat());
        assertNotNull(k.loi());
    }

    @Test
    void thieuPhieuHoacThieuVongTiepTheoKhongCongBo() {
        var goc = l(1, null, 1, 1, "DA_CHOT", u(1, 0, null));
        assertNotNull(QuyTacTongHopBauChon.tongHop(List.of(goc), 1).loi());
        var hopLe = l(1, null, 1, 1, "DA_CHOT", u(1, 1, null));
        assertNotNull(QuyTacTongHopBauChon.tongHop(List.of(hopLe), 2).loi());
        assertTrue(QuyTacTongHopBauChon.tongHop(List.of(hopLe), 1).daHoanTat());
    }
}
