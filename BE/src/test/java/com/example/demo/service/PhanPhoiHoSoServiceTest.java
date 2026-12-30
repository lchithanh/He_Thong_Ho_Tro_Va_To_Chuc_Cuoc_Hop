package com.example.demo.service;

import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.PhanPhoiHoSoRequest;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.NguoiNhan;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TuyChon;

import static org.junit.jupiter.api.Assertions.assertThrows;

class PhanPhoiHoSoServiceTest {
    private final NguoiNhan khach = new NguoiNhan("kh-1", "An", true, true, Set.of("bien-ban"));
    private final NguoiNhan thanhVien = new NguoiNhan("tv-1", "Bình", false, true,
            Set.of("bien-ban", "ket-luan"));
    private final TuyChon mau = new TuyChon(List.of(khach, thanhVien), 1, 2, "", "", "");

    @Test
    void choPhepGuiLienKetVaTepChung() {
        var lienKet = new PhanPhoiHoSoRequest(Set.of("tv-1"), true, false, Set.of(), 1, 2);
        PhanPhoiHoSoService.kiemTra(lienKet, mau);
        var chung = new PhanPhoiHoSoRequest(Set.of("tv-1", "kh-1"), true, true, Set.of("bien-ban"), 1, 2);
        PhanPhoiHoSoService.kiemTra(chung, mau);
    }

    @Test
    void tuChoiKhachKhongCoQuyenNhanTepVaNguoiLa() {
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("kh-1"), false, true, Set.of("diem-danh"), 1, 2));
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("kh-1", "tv-1"), true, true, Set.of("ket-luan"), 1, 2));
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("tv-5"), true, false, Set.of(), 1, 2));
    }

    @Test
    void tuChoiBanCuHoacKenhGuiKhongHopLe() {
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("tv-1"), true, true, Set.of(), 1, 1));
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("kh-1"), true, false, Set.of(), 1, 2));
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("tv-1"), true, false, Set.of("bien-ban"), 1, 2));
    }

    private void phaiTuChoi(PhanPhoiHoSoRequest lenh) {
        assertThrows(ResponseStatusException.class, () -> PhanPhoiHoSoService.kiemTra(lenh, mau));
    }
}
