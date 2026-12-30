package com.example.demo.service;

import java.util.Map;
import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.PhanPhoiHoSoRequest;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.NguoiNhan;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TuyChon;

import static org.junit.jupiter.api.Assertions.*;

class PhanPhoiHoSoServiceTest {
    private final Set<String> bienBan = Set.of("bien-ban");
    private final Set<String> ketLuan = Set.of("ket-luan");
    private final NguoiNhan khach = new NguoiNhan("kh-1", "An", true, true, bienBan, Set.of());
    private final NguoiNhan thanhVien = new NguoiNhan("tv-1", "Bình", false, true,
            Set.of("bien-ban", "ket-luan"), bienBan);
    private final TuyChon mau = new TuyChon(List.of(khach, thanhVien), 1, 2, "", "", "", Set.of(), Map.of(), bienBan);

    @Test
    void guiLaiChiKhiConQuyenDungVanBan() {
        var gui = new PhanPhoiHoSoRequest(Set.of("tv-1"), false, true, Set.of(), 1, 2, bienBan, false, true);
        PhanPhoiHoSoService.kiemTra(gui, mau);
        var sai = new PhanPhoiHoSoRequest(Set.of("tv-1"), false, true, Set.of(), 1, 2, ketLuan, false, true);
        assertThrows(ResponseStatusException.class, () -> PhanPhoiHoSoService.kiemTra(sai, mau));
    }

    @Test
    void capKhongCanEmailVaGuiKemDungPdf() {
        var cap = new PhanPhoiHoSoRequest(Set.of("kh-1"), false, false, Set.of(), 1, 2, bienBan, false);
        PhanPhoiHoSoService.kiemTra(cap, mau);
        var gui = new PhanPhoiHoSoRequest(Set.of("tv-1", "kh-1"), true, true, bienBan, 1, 2, bienBan, false);
        PhanPhoiHoSoService.kiemTra(gui, mau);
    }

    @Test
    void chiBatBuocUrlKhiChonKemLienKet() {
        PhanPhoiHoSoRequest lenh = new PhanPhoiHoSoRequest(
                Set.of("kh-1"), false, true, bienBan, 1, 2, bienBan, false, false, true);
        phaiTuChoi(lenh);

        TuyChon mauCoUrl = new TuyChon(List.of(khach, thanhVien), 1, 2, "",
                "https://emeeting.example.com/ho-so", "https://emeeting.example.com/khach",
                Set.of(), Map.of(), bienBan);
        PhanPhoiHoSoService.kiemTra(lenh, mauCoUrl);
        PhanPhoiHoSoRequest khongEmail = new PhanPhoiHoSoRequest(
                Set.of("kh-1"), false, false, Set.of(), 1, 2, bienBan, false, false, true);
        assertThrows(ResponseStatusException.class, () -> PhanPhoiHoSoService.kiemTra(khongEmail, mauCoUrl));
    }

    @Test
    void tuChoiTepNgoaiQuyenVaNguoiLa() {
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("tv-1"), false, true, ketLuan, 1, 2, bienBan, false));
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("kh-1"), false, true, Set.of("diem-danh"), 1, 2, bienBan, false));
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("kh-1"), false, false, Set.of(), 1, 2, ketLuan, false));
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("tv-5"), true, false, Set.of(), 1, 2, bienBan, false));
    }

    @Test
    void chiThuHoiVanBanDaCapDungPhienBanVaKhongGuiKem() {
        var thuHoi = new PhanPhoiHoSoRequest(Set.of("tv-1"), false, false, Set.of(), 1, 2, bienBan, true);
        PhanPhoiHoSoService.kiemTra(thuHoi, mau);
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("tv-1"), false, false, Set.of(), 1, 2, ketLuan, true));
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("tv-1"), false, false, Set.of(), 1, 1, bienBan, true));
        phaiTuChoi(new PhanPhoiHoSoRequest(Set.of("tv-1"), false, true, bienBan, 1, 2, bienBan, true));
    }

    @Test
    void thuHoiRiengVaKhongKeThuaQuyenKhiThayBanMoi() {
        String lichSu = LichSuVanBanPhatHanh.ghiPhatHanhLanDau(null, "A", "B", null, 1, "Lan");
        assertTrue(LichSuVanBanPhatHanh.nguoiNhan(lichSu).isEmpty());
        lichSu = LichSuVanBanPhatHanh.capNhatQuyen(lichSu, 1, Set.of(2, 3), false, Set.of("tv-2", "tv-3"), "dot", "ngay");
        lichSu = LichSuVanBanPhatHanh.capNhatQuyen(lichSu, 1, Set.of(2), true, Set.of("tv-2"), null, "ngay");
        lichSu = LichSuVanBanPhatHanh.ghiEmail(lichSu, "dot", Map.of("tv-2", true, "tv-3", false));
        var theoDoi = LichSuVanBanPhatHanh.theoDoi(lichSu);
        assertFalse(theoDoi.daCap().containsKey("tv-2"));
        assertEquals("LOI", theoDoi.daCap().get("tv-3").email());
        assertEquals(Set.of(3), LichSuVanBanPhatHanh.nguoiNhan(lichSu));
        var ban = LichSuVanBanPhatHanh.xem("A", "B", lichSu);
        assertNull(ban.lichSu().getFirst().nguoiNhan());
        var daThuHoiQuyen = LichSuVanBanPhatHanh.banChoThanhVien(ban, lichSu, 2);
        assertTrue(daThuHoiQuyen.lichSu().isEmpty());
        assertEquals("B", daThuHoiQuyen.noiDung());
        assertFalse(daThuHoiQuyen.duocTaiZip());
        assertTrue(LichSuVanBanPhatHanh.banChoThanhVien(ban, lichSu, 3).duocTaiZip());
        var moi = new LichSuVanBanPhatHanh.Lan(2, "THAY_THE", null, "A", "C", 1, "Lan", null);
        lichSu = LichSuVanBanPhatHanh.ghi(lichSu, "A", "B", null, 1, "Lan", moi);
        assertTrue(LichSuVanBanPhatHanh.nguoiNhan(lichSu).isEmpty());
    }

    private void phaiTuChoi(PhanPhoiHoSoRequest lenh) {
        assertThrows(ResponseStatusException.class, () -> PhanPhoiHoSoService.kiemTra(lenh, mau));
    }
}
