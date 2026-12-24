package com.example.demo.service;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import com.example.demo.dto.response.BauChonResponses.UngVien;

class QuyTacKiemPhieuBauTest {
    private UngVien ungVien(int id, int votes) {
        return new UngVien(id, "Ứng viên " + id, votes, null);
    }

    @Test
    void chonDungSoSuat() {
        var kq = QuyTacKiemPhieuBau.tinh(List.of(ungVien(2, 3), ungVien(1, 5), ungVien(3, 1)), 2);
        assertEquals(0, kq.soSuatConLai());
        assertEquals(
                List.of("DUOC_CHON", "DUOC_CHON", "LOAI"),
                kq.ungVien().stream().map(UngVien::ketQua).toList());
    }

    @Test
    void dongPhieuTaiRanhGioiCanBauPhu() {
        var kq = QuyTacKiemPhieuBau
                .tinh(
                        List
                                .of(
                                        ungVien(1, 8),
                                        ungVien(2, 5),
                                        ungVien(3, 5),
                                        ungVien(4, 1)),
                        2);
        assertEquals(1, kq.soSuatConLai());
        assertEquals(
                List.of("DUOC_CHON", "DONG_PHIEU", "DONG_PHIEU", "LOAI"),
                kq.ungVien().stream().map(UngVien::ketQua).toList());
    }

    @Test
    void khongKiemPhieuKhiThieuUngVienCoPhieu() {
        var ds = List.of(ungVien(1, 4), ungVien(2, 0), ungVien(3, 0));
        assertFalse(QuyTacKiemPhieuBau.duSoUngVienCoPhieu(ds, 2));
        assertTrue(QuyTacKiemPhieuBau.duSoUngVienCoPhieu(ds, 1));
        assertThrows(IllegalArgumentException.class, () -> QuyTacKiemPhieuBau.tinh(ds, 2));
        assertFalse(QuyTacKiemPhieuBau.duSoUngVienCoPhieu(List.of(ungVien(1, 0)), 1));
    }

    @Test
    void tuChoiSoSuatVuotQuaDanhSach() {
        assertThrows(
                IllegalArgumentException.class,
                () -> QuyTacKiemPhieuBau.tinh(List.of(ungVien(1, 1)), 2));
    }
}
