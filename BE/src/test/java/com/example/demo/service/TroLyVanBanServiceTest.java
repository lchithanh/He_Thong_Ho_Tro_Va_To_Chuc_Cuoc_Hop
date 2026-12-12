package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.example.demo.entity.CuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

class TroLyVanBanServiceTest {
    private final CuocHopRepository hops = mock(CuocHopRepository.class);
    private final QuyenKetLuanService quyen = mock(QuyenKetLuanService.class);
    private final GhiChuCuocHopService so = mock(GhiChuCuocHopService.class);
    private final TroLyVanBanService service = new TroLyVanBanService(hops,
            mock(KetLuanCuocHopRepository.class), quyen, so, mock(GoiYKetQuaBienBanService.class));

    private CuocHop hopDaKetThuc() {
        var hop = mock(CuocHop.class);
        when(hop.getTrangThai()).thenReturn("DA_KET_THUC");
        when(hops.findById(1)).thenReturn(Optional.of(hop));
        ReflectionTestUtils.setField(service, "url", "");
        return hop;
    }

    @Test void chiLayNoiDungChotVaMaGhiChu() {
        hopDaKetThuc();
        when(so.xem(1, 6)).thenReturn(List.of(
                new GhiChuCuocHopService.GhiChu(7, "A", "Lan", "Nháp", "Chọn A", 2, List.of()),
                new GhiChuCuocHopService.GhiChu(8, "B", "Lan", "Nháp", " ", 1)));
        var kq = service.tao(1, 6, "ket-luan", false, null);
        assertTrue(kq.noiDung().contains("[GC-7] Chọn A"));
        assertFalse(kq.noiDung().contains("GC-8"));
        assertFalse(kq.noiDung().contains("Nháp"));
        assertFalse(kq.aiSanSang());
    }

    @Test void khongDocGhiChuKhiThieuQuyen() {
        var hop = hopDaKetThuc();
        doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN)).when(quyen).kiemTraThuKy(hop, 9);
        assertThrows(ResponseStatusException.class, () -> service.tao(1, 9, "ket-luan", false, null));
        verifyNoInteractions(so);
    }
}
