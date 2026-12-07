package com.example.demo.service;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import com.example.demo.service.BauChonService.UngVien;

class QuyTacKiemPhieuBauTest {
    private UngVien ungVien(int id, int votes) {
        return new UngVien(id, "Ứng viên " + id, votes, null);
    }

    @Test
    void chonDungSoSuat() {
        var kq = QuyTacKiemPhieuBau.tinh(List.of(ungVien(2, 3), ungVien(1, 5), ungVien(3, 1)), 2);
        assertEquals(0, kq.soSuatConLai());
        assertEquals(List.of("DUOC_CHON", "DUOC_CHON", "LOAI"),
                kq.ungVien().stream().map(UngVien::ketQua).toList());
    }

    @Test
    void dongPhieuTaiRanhGioiCanBauPhu() {
        var kq = QuyTacKiemPhieuBau.tinh(List.of(ungVien(1, 8), ungVien(2, 5),
                ungVien(3, 5), ungVien(4, 1)), 2);
        assertEquals(1, kq.soSuatConLai());
        assertEquals(List.of("DUOC_CHON", "DONG_PHIEU", "DONG_PHIEU", "LOAI"),
                kq.ungVien().stream().map(UngVien::ketQua).toList());
    }

    @Test
    void tuChoiSoSuatVuotQuaDanhSach() {
        assertThrows(IllegalArgumentException.class,
                () -> QuyTacKiemPhieuBau.tinh(List.of(ungVien(1, 1)), 2));
    }
}
