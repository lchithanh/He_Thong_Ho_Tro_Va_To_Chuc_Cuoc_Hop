package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NghiSuCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.NghiSuCuocHopRepository;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class NghiSuCuocHopServiceTest {
    private final CuocHopRepository hopRepo = mock(CuocHopRepository.class);
    private final NghiSuCuocHopRepository nsRepo = mock(NghiSuCuocHopRepository.class);
    private final PhanCongXuLyKeHoachService phanCong = mock(PhanCongXuLyKeHoachService.class);
    private final NghiSuCuocHopService service = new NghiSuCuocHopService(hopRepo, nsRepo,
            mock(NguoiDungHienTaiService.class), phanCong, mock(ThanhVienCuocHopService.class),
            mock(ChiTietLoiMoiCuocHopService.class), mock(CapNhatHoSoRealtime.class));

    private CuocHop hopDangHop() {
        var hop = new CuocHop();
        hop.setCuocHopId(1);
        hop.setTrangThai("DANG_DIEN_RA");
        hop.setThoiGianBatDauThucTe(LocalDateTime.now());
        when(hopRepo.findByIdForUpdate(1)).thenReturn(Optional.of(hop));
        return hop;
    }

    @Test void nguoiKhongDuocPhanCongKhongSua() {
        hopDangHop();
        var ex = assertThrows(ResponseStatusException.class, () -> service.tao(1, 2,
                new NghiSuCuocHopService.NoiDung("Nội dung", null, 30, null)));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verifyNoInteractions(nsRepo);
    }

    @Test void khongMoMucNeuDangCoMucKhacThaoLuan() {
        var hop = hopDangHop();
        when(phanCong.laThuKyToChuc(hop, 2)).thenReturn(true);
        var muc = new NghiSuCuocHop();
        muc.setTrangThai(QuyTacNghiSu.CHUA);
        when(nsRepo.findByNghiSuIdAndCuocHopId(3,1)).thenReturn(Optional.of(muc));
        when(nsRepo.existsByCuocHopIdAndTrangThai(1, QuyTacNghiSu.DANG)).thenReturn(true);
        var ex = assertThrows(ResponseStatusException.class, () -> service.chuyen(1, 3, 2,
                new NghiSuCuocHopService.ChuyenTrangThai(QuyTacNghiSu.DANG, null, 0L)));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        verify(nsRepo, never()).saveAndFlush(any());
    }

    @Test void phienBanCuKhongGhiDeNoiDungMoi() {
        var hop = hopDangHop();
        when(phanCong.laThuKyToChuc(hop, 2)).thenReturn(true);
        var muc = new NghiSuCuocHop();
        muc.setPhienBan(2L);
        when(nsRepo.findByNghiSuIdAndCuocHopId(3,1)).thenReturn(Optional.of(muc));
        var ex = assertThrows(ResponseStatusException.class, () -> service.sua(1, 3, 2,
                new NghiSuCuocHopService.NoiDung("Nội dung", null, 30, 1L)));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        verify(nsRepo, never()).saveAndFlush(any());
    }
}
