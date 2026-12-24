package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.PhongHop;
import com.example.demo.model.TrangThaiPhongHopThayDoi;
import com.example.demo.repository.LichHopRepository;
import com.example.demo.repository.PhongHopRepository;

class PhongHopSuCoTest {
    private final PhongHopRepository phongRepository = mock(PhongHopRepository.class);
    private final LichHopRepository lichRepository = mock(LichHopRepository.class);
    private final CapNhatHoSoRealtime realtime = mock(CapNhatHoSoRealtime.class);
    private final ThongBaoService thongBao = mock(ThongBaoService.class);
    private final ThongBaoEmailCuocHop email = mock(ThongBaoEmailCuocHop.class);
    private final ApplicationEventPublisher suKien = mock(ApplicationEventPublisher.class);
    private final PhongHopService phongService = new PhongHopService(
            phongRepository,
            realtime,
            lichRepository,
            suKien);
    private final ThongBaoSuCoPhongHopService suCoService = new ThongBaoSuCoPhongHopService(
            phongRepository,
            lichRepository,
            realtime,
            thongBao,
            email);
    private final PhongHop phong = new PhongHop();

    @BeforeEach
    void chuanBi() {
        phong.setPhongHopId(1);
        phong.setTenPhongHop("Phòng A");
        phong.setTrangThai("SAN_SANG");
        when(phongRepository.findById(1)).thenReturn(Optional.of(phong));
        when(phongRepository.save(phong)).thenReturn(phong);
    }

    @Test
    void doiTrangThaiPhatSuKienMotLanVaKhongThayDoiLich() {
        phongService.capNhatTrangThai(1, "BAO_TRI");
        phongService.capNhatTrangThai(1, "BAO_TRI");
        assertEquals("BAO_TRI", phong.getTrangThai());
        verify(lichRepository, times(2)).khoaPhongHop(phong);
        verify(phongRepository, times(1)).save(phong);
        verify(suKien, times(1)).publishEvent(new TrangThaiPhongHopThayDoi(1, "BAO_TRI"));
        verify(lichRepository, never()).timLichBiAnhHuongBoiPhong(anyInt(), any());
    }

    @Test
    void thongBaoGopTheoCuocHopVaChiGuiEmailLichDaCongBo() {
        phong.setTrangThai("BAO_TRI");
        CuocHop hop = cuocHop(5);
        LichHop chot = lich(hop, 10, "DA_XAC_NHAN");
        LichHop nhap = lich(hop, 11, "DE_XUAT");
        when(lichRepository.timLichBiAnhHuongBoiPhong(eq(1), any()))
                .thenReturn(List.of(chot, nhap));
        when(realtime.nguoiNhanCapNhatLich(hop, chot, true)).thenReturn(Set.of(2, 3));
        when(realtime.nguoiNhanCapNhatLich(hop, nhap, false)).thenReturn(Set.of(2, 4));

        suCoService.xuLy(new TrangThaiPhongHopThayDoi(1, "BAO_TRI"));

        verify(thongBao)
                .guiTheoId(
                        eq(hop),
                        isNull(),
                        eq("PHONG_HOP_SU_CO"),
                        eq("Phòng họp không sẵn sàng"),
                        contains("Phòng A"),
                        eq(Set.of(2, 3, 4)));
        verify(email).baoTrangThaiPhong(eq(chot), eq("đang bảo trì"), anyString(), eq(false));
        verify(email, never()).baoTrangThaiPhong(eq(nhap), anyString(), anyString(), anyBoolean());
        assertEquals("DA_XAC_NHAN", chot.getTrangThai());
        assertEquals("DE_XUAT", nhap.getTrangThai());
    }

    @Test
    void khongGuiThongBaoCuKhiTrangThaiDaThayDoi() {
        suCoService.xuLy(new TrangThaiPhongHopThayDoi(1, "BAO_TRI"));
        verifyNoInteractions(lichRepository, thongBao, email);
    }

    @Test
    void phongSanSangTroLaiKhongTuDongDuyetLich() {
        CuocHop hop = cuocHop(5);
        LichHop lich = lich(hop, 10, "DE_XUAT");
        when(lichRepository.timLichBiAnhHuongBoiPhong(eq(1), any())).thenReturn(List.of(lich));
        when(realtime.nguoiNhanCapNhatLich(hop, lich, false)).thenReturn(Set.of(2));
        suCoService.xuLy(new TrangThaiPhongHopThayDoi(1, "SAN_SANG"));
        verify(thongBao)
                .guiTheoId(
                        eq(hop),
                        isNull(),
                        eq("PHONG_HOP_SAN_SANG"),
                        anyString(),
                        anyString(),
                        eq(Set.of(2)));
        verifyNoInteractions(email);
        assertEquals("DE_XUAT", lich.getTrangThai());
    }

    private CuocHop cuocHop(int id) {
        CuocHop hop = new CuocHop();
        hop.setCuocHopId(id);
        hop.setLoaiHinh("TRUC_TIEP");
        return hop;
    }

    private LichHop lich(CuocHop hop, int id, String trangThai) {
        LichHop lich = new LichHop();
        lich.setLichHopId(id);
        lich.setCuocHop(hop);
        lich.setPhongHop(phong);
        lich.setTrangThai(trangThai);
        lich.setThoiGianBatDau(LocalDateTime.now().plusDays(1));
        lich.setThoiGianKetThuc(lich.getThoiGianBatDau().plusHours(1));
        return lich;
    }
}
