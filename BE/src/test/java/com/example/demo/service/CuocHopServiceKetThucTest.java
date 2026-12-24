package com.example.demo.service;

import com.example.demo.dto.response.BauChonResponses;
import com.example.demo.dto.response.DieuKienBatDauResponses;
import com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection;
import com.example.demo.dto.response.TomTatHoSoKetThucResponses;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.entity.*;
import com.example.demo.repository.*;

class CuocHopServiceKetThucTest {
    private final CuocHopRepository hopRepo = mock(CuocHopRepository.class);
    private final BieuQuyetRepository bqRepo = mock(BieuQuyetRepository.class);
    private final BauChonService bau = mock(BauChonService.class);
    private final ThongBaoService thongBao = mock(ThongBaoService.class);
    private final CapNhatHoSoRealtime realtime = mock(CapNhatHoSoRealtime.class);
    private final PhanQuyenCuocHopService quyen = mock(PhanQuyenCuocHopService.class);
    private final DieuKienBatDauService dieuKien = mock(DieuKienBatDauService.class);
    private final TomTatHoSoKetThuc tomTat = mock(TomTatHoSoKetThuc.class);
    private final CuocHopService service = new CuocHopService(
            realtime,
            bau,
            bqRepo,
            mock(ThanhVienCuocHopService.class),
            mock(NguoiDungRepository.class),
            quyen,
            hopRepo,
            mock(NguoiDungHienTaiService.class),
            mock(PhanCongXuLyKeHoachService.class),
            mock(KhachMoiCuocHopRepository.class),
            thongBao,
            dieuKien,
            mock(LichSuPheDuyetService.class),
            tomTat);
    private final CuocHop hop = new CuocHop();

    private NguoiDung nguoi(int id) {
        var nd = new NguoiDung();
        nd.setNguoiDungId(id);
        nd.setTrangThai("HOAT_DONG");
        return nd;
    }

    @BeforeEach
    void chuanBi() {
        hop.setCuocHopId(10);
        hop.setTieuDe("Họp thử");
        hop.setTrangThai("DANG_DIEN_RA");
        hop.setThoiGianBatDauThucTe(LocalDateTime.now().minusMinutes(30));
        hop.setNguoiChuTri(nguoi(1));
        hop.setThuKyCuocHop(nguoi(2));
        when(hopRepo.findByIdForUpdate(10)).thenReturn(Optional.of(hop));
        when(bqRepo.findByCuocHop_CuocHopIdAndTrangThaiOrderByBieuQuyetIdAsc(10, "DANG_MO"))
                .thenReturn(List.of());
        when(bau.layVongCanXuLy(10)).thenReturn(List.of());
        when(bau.layDeCuDangMo(10)).thenReturn(List.of());
    }

    @Test
    void baoCaoBanGiaoKhongBatBuocAIHoacNghiQuyet() {
        when(hopRepo.findById(10)).thenReturn(Optional.of(hop));
        var thamDu = mock(DieuKienBatDauResponses.BaoCao.class);
        when(thamDu.datTyLe()).thenReturn(true);
        when(thamDu.coMat()).thenReturn(3);
        when(thamDu.tongMoi()).thenReturn(4);
        when(dieuKien.baoCao(eq(hop), eq(1), any(LocalDateTime.class))).thenReturn(thamDu);
        when(bqRepo.findByCuocHop_CuocHopId(10)).thenReturn(List.of());
        when(tomTat.lay(10))
                .thenReturn(new TomTatHoSoKetThucResponses.SoLieu(0, 0, 0, 0, 2, false));
        var bc = service.layDieuKienKetThuc(10, 1);
        assertTrue(bc.duocKetThuc());
        assertFalse(bc.hoSoBanGiao().coNhapAI());
        assertEquals(2, bc.hoSoBanGiao().soNghiQuyetChuaXuLy());
        assertTrue(bc.canhBao().stream().anyMatch(s -> s.contains("nghị quyết")));
    }

    @Test
    void chanKhiCoBieuQuyetMo() {
        var bq = new BieuQuyet();
        bq.setBieuQuyetId(5);
        bq.setTieuDe("Biểu quyết A");
        when(bqRepo.findByCuocHop_CuocHopIdAndTrangThaiOrderByBieuQuyetIdAsc(10, "DANG_MO"))
                .thenReturn(List.of(bq));
        var ex = assertThrows(ResponseStatusException.class, () -> service.ketThucCuocHop(10, 1));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertTrue(ex.getReason().contains("Biểu quyết A"));
        assertNull(hop.getThoiGianKetThucThucTe());
        verifyNoInteractions(thongBao, realtime);
    }

    @Test
    void chanKhiConBauPhuChuaMo() {
        when(bau.layVongCanXuLy(10))
                .thenReturn(
                        List
                                .of(
                                        new QuyTacKetThucCuocHopProjection.Luot(
                                                3,
                                                2,
                                                1,
                                                "Bầu phụ",
                                                1,
                                                "NHAP")));
        assertThrows(ResponseStatusException.class, () -> service.ketThucCuocHop(10, 1));
        assertNull(hop.getThoiGianKetThucThucTe());
        verifyNoInteractions(thongBao, realtime);
    }

    @Test
    void chanKhiConDeCu() {
        when(bau.layDeCuDangMo(10))
                .thenReturn(
                        List
                                .of(
                                        new BauChonResponses.CuocBau(
                                                4,
                                                "Đề cử mới",
                                                true,
                                                "DANG_DE_CU",
                                                1,
                                                "BOTH",
                                                null,
                                                "AN_DANH")));
        var ex = assertThrows(ResponseStatusException.class, () -> service.ketThucCuocHop(10, 1));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertTrue(ex.getReason().contains("Đề cử mới"));
        assertNull(hop.getThoiGianKetThucThucTe());
    }

    @Test
    void thuKyPhuTrachVanDuocKetThuc() {
        when(quyen.laThuKyDuocPhanCong(10, 2)).thenReturn(true);
        service.ketThucCuocHop(10, 2);
        assertEquals("DA_KET_THUC", hop.getTrangThai());
    }

    @Test
    void ketThucMotLanVaGuiThongBaoThanhVien() {
        var tv = new ThanhVienCuocHop();
        tv.setNguoiDung(nguoi(3));
        tv.setTrangThaiMoi("DA_XAC_NHAN");
        hop.getDanhSachThanhVien().add(tv);
        service.ketThucCuocHop(10, 1);
        var ketThuc = hop.getThoiGianKetThucThucTe();
        assertNotNull(ketThuc);
        assertEquals("DA_KET_THUC", hop.getTrangThai());
        assertEquals("SAU_CUOC_HOP", hop.getBuocXuLyHienTai());
        service.ketThucCuocHop(10, 1);
        assertEquals(ketThuc, hop.getThoiGianKetThucThucTe());
        verify(realtime, times(1)).baoCuocHop(hop, 1);
        verify(thongBao, times(1))
                .gui(
                        eq(hop),
                        eq(1),
                        eq("CUOC_HOP_KET_THUC"),
                        anyString(),
                        anyString(),
                        eq(hop.getNguoiChuTri()),
                        eq(hop.getThuKyCuocHop()),
                        eq(tv.getNguoiDung()));
    }

    @Test
    void thanhVienKhongDuocKetThuc() {
        var ex = assertThrows(ResponseStatusException.class, () -> service.ketThucCuocHop(10, 3));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        assertNull(hop.getThoiGianKetThucThucTe());
    }
}
