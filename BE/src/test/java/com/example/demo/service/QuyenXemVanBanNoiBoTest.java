package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import java.time.LocalDateTime;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class QuyenXemVanBanNoiBoTest {
    @Mock
    private ThanhVienCuocHopRepository thanhVien;
    @InjectMocks
    private PhanCongXuLyKeHoachService phanCong;

    private final CuocHop hop = new CuocHop();

    @BeforeEach
    void taoCuocHopDaKetThuc() {
        hop.setCuocHopId(7);
        hop.setThoiGianKetThucThucTe(LocalDateTime.of(2026, 12, 30, 10, 0));
    }

    private void moiThanhVien() {
        when(thanhVien.existsByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndTrangThaiMoiIn(
                7, 2, Set.of("DA_XAC_NHAN", "CHO_PHAN_HOI"))).thenReturn(true);
    }

    @Test
    void chuaPhanPhoiVanDuocXemBanDaPhatHanh() {
        moiThanhVien();
        assertTrue(phanCong.duocXemVanBanNoiBo(hop, 2, null));
        assertFalse(LichSuVanBanPhatHanh.duocTaiZip(null, 2));
        assertFalse(phanCong.duocXemVanBanNoiBo(hop, 9, null));
    }

    @Test
    void thuHoiPhanPhoiChiGoQuyenZip() {
        moiThanhVien();
        String goc = LichSuVanBanPhatHanh.ghiPhatHanhLanDau(null, "Biên bản", "Nội dung", null, 1, "Thư ký");
        String daCap = LichSuVanBanPhatHanh.capNhatQuyen(
                goc, 1, Set.of(2), false, Set.of("tv-2"), null, "2026-12-30");
        assertTrue(LichSuVanBanPhatHanh.duocTaiZip(daCap, 2));

        String thuHoi = LichSuVanBanPhatHanh.capNhatQuyen(
                daCap, 1, Set.of(2), true, Set.of("tv-2"), null, null);
        assertTrue(phanCong.duocXemVanBanNoiBo(hop, 2, thuHoi));
        assertFalse(LichSuVanBanPhatHanh.duocTaiZip(thuHoi, 2));
        assertEquals("HIEN_HANH", LichSuVanBanPhatHanh.xem("Biên bản", "Nội dung", thuHoi).trangThai());
    }

    @Test
    void thuHoiVanBanThiKhongDuocXemKeCaKhiCoLoiMoi() {
        moiThanhVien();
        assertTrue(phanCong.duocXemVanBanNoiBo(hop, 2, null));
        var moc = new LichSuVanBanPhatHanh.Lan(2, "THU_HOI", "Sai nội dung", "A", null, 1, "An", null);
        String lichSu = LichSuVanBanPhatHanh.ghi(null, "A", "B", null, 1, "An", moc);
        assertFalse(phanCong.duocXemVanBanNoiBo(hop, 2, lichSu));
        assertFalse(LichSuVanBanPhatHanh.duocTaiZip(lichSu, 2));
    }
}
