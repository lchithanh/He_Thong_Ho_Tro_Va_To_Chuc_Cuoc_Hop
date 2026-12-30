package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.PhanPhoiHoSoRepository;
import com.example.demo.entity.PhanPhoiHoSo;
import java.util.Optional;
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
    @Mock private PhanPhoiHoSoRepository phanPhoiRepository;
    @InjectMocks private QuyenPhanPhoiService quyenPhanPhoi;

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
        assertFalse(quyenPhanPhoi.duocNhanNoiBo(7, 2, "bien-ban", 1));
        assertFalse(phanCong.duocXemVanBanNoiBo(hop, 9, null));
    }

    @Test
    void thuHoiPhanPhoiChiGoQuyenZip() {
        moiThanhVien();
        String goc = LichSuVanBanPhatHanh.ghiPhatHanhLanDau(null, "Biên bản", "Nội dung", null, 1, "Thư ký");
        PhanPhoiHoSo quyen = new PhanPhoiHoSo();
        quyen.setTrangThai("DA_CAP");
        when(phanPhoiRepository.findByCuocHopIdAndLoaiVanBanAndPhienBanAndNguoiDungId(7, "bien-ban", 1, 2))
                .thenReturn(Optional.of(quyen));
        assertTrue(quyenPhanPhoi.duocNhanNoiBo(7, 2, "bien-ban", 1));

        quyenPhanPhoi.capNhat(7, "bien-ban", 1, 2, null, true, null);
        assertTrue(phanCong.duocXemVanBanNoiBo(hop, 2, goc));
        assertFalse(quyenPhanPhoi.duocNhanNoiBo(7, 2, "bien-ban", 1));
        assertEquals("HIEN_HANH", LichSuVanBanPhatHanh.xem("Biên bản", "Nội dung", goc).trangThai());
    }

    @Test
    void thuHoiVanBanThiKhongDuocXemKeCaKhiCoLoiMoi() {
        moiThanhVien();
        assertTrue(phanCong.duocXemVanBanNoiBo(hop, 2, null));
        var moc = new LichSuVanBanPhatHanh.Lan(2, "THU_HOI", "Sai nội dung", "A", null, 1, "An", null);
        String lichSu = LichSuVanBanPhatHanh.ghi(null, "A", "B", null, 1, "An", moc);
        assertFalse(phanCong.duocXemVanBanNoiBo(hop, 2, lichSu));
        assertNull(quyenPhanPhoi.banChoThanhVien(7, "bien-ban",
                LichSuVanBanPhatHanh.xem("A", "B", lichSu), 2));
    }
}
