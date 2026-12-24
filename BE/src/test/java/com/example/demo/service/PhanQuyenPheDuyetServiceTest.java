package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PhanQuyenPheDuyetServiceTest {
    private final PhanQuyenPheDuyetService service = new PhanQuyenPheDuyetService(
            mock(PhanQuyenCuocHopService.class),
            mock(KhachMoiCuocHopRepository.class));

    @Test
    void chiChoDuyetODungBuoc() {
        CuocHop ch = new CuocHop();
        YeuCauPheDuyet yc = new YeuCauPheDuyet();
        yc.setCuocHop(ch);
        yc.setCapPheDuyet("LANH_DAO");
        ch.setBuocXuLyHienTai("CHO_THU_KY_LANH_DAO");
        assertFalse(service.dangChoDungCapDuyet(yc));
        ch.setBuocXuLyHienTai("CHO_LANH_DAO");
        assertTrue(service.dangChoDungCapDuyet(yc));
        yc.setCapPheDuyet("TRUONG_PHONG");
        assertFalse(service.dangChoDungCapDuyet(yc));
        ch.setBuocXuLyHienTai("CHO_TRUONG_PHONG");
        assertTrue(service.dangChoDungCapDuyet(yc));
    }

    @Test
    void tuChoiNguoiKhongDuocChiDinh() {
        YeuCauPheDuyet yc = new YeuCauPheDuyet();
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraNguoiDuyet(yc, 1)).getStatusCode());
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraThuKyNhan(yc, 1)).getStatusCode());
    }
}
