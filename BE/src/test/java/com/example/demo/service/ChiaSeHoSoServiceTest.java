package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.CuocHopDangDienRaResponse;
import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.HoSoPhongHopResponses.VanBan;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

class ChiaSeHoSoServiceTest {
    private final ThanhVienCuocHopService phong = mock(ThanhVienCuocHopService.class);
    private final HoSoPhongHopService hoSo = mock(HoSoPhongHopService.class);
    private final CuocHopRepository hop = mock(CuocHopRepository.class);
    private final ThanhVienCuocHopRepository tv = mock(ThanhVienCuocHopRepository.class);
    private final ThongBaoService tin = mock(ThongBaoService.class);
    private final ChiaSeHoSoService chiaSe = new ChiaSeHoSoService(phong, hoSo, hop, tv, tin);

    @Test
    void chanThanhVienVaHoSoChuaHoanTat() {
        CuocHopDangDienRaResponse p = mock(CuocHopDangDienRaResponse.class);
        when(phong.layPhongHop(12, 1)).thenReturn(p);
        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> chiaSe.gui(12, 1)).getStatusCode().value());
        when(p.laThuKyToChuc()).thenReturn(true);
        when(p.trangThai()).thenReturn("DA_KET_THUC");
        when(hoSo.xem(12, 1)).thenReturn(mock(HoSo.class));
        assertEquals(409, assertThrows(ResponseStatusException.class,
                () -> chiaSe.gui(12, 1)).getStatusCode().value());
        verifyNoInteractions(tin);
    }

    @Test
    void chiGuiChoThanhVienConQuyenVaDangHoatDong() {
        CuocHopDangDienRaResponse p = mock(CuocHopDangDienRaResponse.class);
        when(phong.layPhongHop(12, 1)).thenReturn(p);
        when(p.laChuTri()).thenReturn(true);
        when(p.trangThai()).thenReturn("DA_KET_THUC");
        VanBan vb = new VanBan("T", "N", "DA_PHAT_HANH", true, List.of(),
                new LichSuVanBanPhatHanh.HieuLuc("T", "N", "HIEN_HANH", 1, List.of()));
        when(hoSo.xem(12, 1)).thenReturn(new HoSo("", List.of(), List.of(), List.of(), vb, vb, false));
        CuocHop cuocHop = mock(CuocHop.class);
        when(hop.findById(12)).thenReturn(Optional.of(cuocHop));
        ThanhVienCuocHop nhan = tao(2, "DA_XAC_NHAN", "HOAT_DONG");
        NguoiDung nguoiNhan = nhan.getNguoiDung();
        List<ThanhVienCuocHop> danhSach = List.of(
                tao(1, "DA_XAC_NHAN", "HOAT_DONG"), nhan, tao(3, "DA_HUY", "HOAT_DONG"),
                tao(4, "TU_CHOI", "HOAT_DONG"), tao(5, "CHO_PHAN_HOI", "KHOA"));
        when(tv.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(12)).thenReturn(danhSach);
        assertEquals(1, chiaSe.gui(12, 1));
        verify(tin).gui(eq(cuocHop), eq(1), eq("HO_SO_SAU_HOP"), anyString(), anyString(),
                eq(nguoiNhan));
    }

    private ThanhVienCuocHop tao(int id, String moi, String taiKhoan) {
        ThanhVienCuocHop thanhVien = mock(ThanhVienCuocHop.class);
        NguoiDung nd = mock(NguoiDung.class);
        when(nd.getNguoiDungId()).thenReturn(id);
        when(nd.getTrangThai()).thenReturn(taiKhoan);
        when(thanhVien.getTrangThaiMoi()).thenReturn(moi);
        when(thanhVien.getNguoiDung()).thenReturn(nd);
        return thanhVien;
    }
}
