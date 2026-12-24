package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Set;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhongHop;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.*;

class DoiLichSuCoPhongHopTest {
    private final LichHopRepository lichRepository = mock(LichHopRepository.class);
    private final CuocHopRepository hopRepository = mock(CuocHopRepository.class);
    private final NguoiDungRepository nguoiRepository = mock(NguoiDungRepository.class);
    private final LichSuPheDuyetService lichSu = mock(LichSuPheDuyetService.class);
    private final ThongBaoService thongBao = mock(ThongBaoService.class);
    private final ThongBaoEmailCuocHop email = mock(ThongBaoEmailCuocHop.class);
    private final CapNhatHoSoRealtime realtime = mock(CapNhatHoSoRealtime.class);
    private final YeuCauPheDuyetRepository yeuCauRepository = mock(YeuCauPheDuyetRepository.class);
    private final LichHopService service = new LichHopService(
            mock(LichHopJdbcRepository.class),
            mock(GoiYLichHopRepository.class),
            mock(PhanHoiDoiLichService.class),
            mock(NhatKyDoiLichService.class),
            realtime,
            thongBao,
            mock(PhanCongXuLyKeHoachService.class),
            email,
            mock(TrangThaiEmailDoiLich.class),
            mock(HuyCuocHopService.class),
            lichRepository,
            mock(QuyTrinhKeHoachService.class),
            mock(XacNhanLichHopService.class),
            hopRepository,
            mock(PhongHopRepository.class),
            nguoiRepository,
            lichSu,
            mock(PhanQuyenCuocHopService.class),
            mock(ThanhVienCuocHopRepository.class),
            yeuCauRepository);

    private final CuocHop hop = new CuocHop();
    private final PhongHop phongCu = new PhongHop();
    private final LichHop cu = new LichHop();
    private final LichHop moi = new LichHop();
    private final NguoiDung nguoiDuyet = new NguoiDung();

    @BeforeEach
    void chuanBi() {
        hop.setCuocHopId(1);
        hop.setLoaiHinh("TRUC_TIEP");
        hop.setTrangThai("DA_DUYET");
        hop.setBuocXuLyHienTai("THU_KY_TO_CHUC");
        phongCu.setPhongHopId(5);
        phongCu.setTrangThai("BAO_TRI");
        cu.setCuocHop(hop);
        cu.setLichHopId(10);
        cu.setTrangThai("DA_XAC_NHAN");
        cu.setPhongHop(phongCu);
        cu.setThoiGianBatDau(LocalDateTime.now().plusHours(1));
        cu.setThoiGianKetThuc(cu.getThoiGianBatDau().plusHours(1));
        moi.setLichHopId(11);
        moi.setCuocHop(hop);
        moi.setTrangThai("DE_XUAT");
        moi.setLaLichDoi(true);
        moi.setLichThayThe(cu);
        moi.setThoiGianBatDau(cu.getThoiGianBatDau().plusHours(2));
        moi.setThoiGianKetThuc(moi.getThoiGianBatDau().plusHours(1));
        moi.setHanPhanHoiDoiLich(LocalDateTime.now().minusMinutes(1));
        moi.setLyDoThayDoi("Đổi phòng do sự cố");
        hop.getDanhSachLichHop().addAll(java.util.List.of(cu, moi));
        nguoiDuyet.setNguoiDungId(3);
        nguoiDuyet.setTrangThai("HOAT_DONG");
        when(nguoiRepository.findById(3)).thenReturn(Optional.of(nguoiDuyet));
        when(lichRepository.findById(11)).thenReturn(Optional.of(moi));
        when(hopRepository.findByIdForUpdate(1)).thenReturn(Optional.of(hop));
        when(lichRepository.save(moi)).thenReturn(moi);
        when(realtime.nguoiNhanCapNhatLich(hop, moi, true)).thenReturn(Set.of(3, 4));
    }

    @Test
    void hetHanKhongGiuLichCuDangBaoTri() {
        service.xuLyKhiKhongChotDuocDoiLich(11);
        assertEquals("TU_CHOI", moi.getTrangThai());
        assertEquals("DA_XAC_NHAN", cu.getTrangThai());
        assertFalse(ThaoTacCuocHop.choXacNhanDoiLich(hop));
        verify(lichSu)
                .ghiNhan(
                        eq(1),
                        eq(11),
                        isNull(),
                        isNull(),
                        eq("LICH_HOP"),
                        eq("TU_DE_XUAT_LAI"),
                        anyString());
        verify(email, never()).giuLichCu(any(), anyString());
        verify(email).deXuatDoiLichKhongThanhCong(eq(cu), anyString());
    }

    @Test
    void hetHanVanGiuLichCuNeuPhongDaSanSang() {
        phongCu.setTrangThai("SAN_SANG");
        service.xuLyKhiKhongChotDuocDoiLich(11);
        assertEquals("TU_CHOI", moi.getTrangThai());
        verify(email).giuLichCu(eq(cu), anyString());
        verify(lichSu)
                .ghiNhan(
                        eq(1),
                        eq(11),
                        isNull(),
                        isNull(),
                        eq("LICH_HOP"),
                        eq("TU_GIU_LICH_CU"),
                        anyString());
    }

    @Test
    void khongChoNguoiDuyetGiuLichCuKhiPhongBaoTri() {
        var ex = assertThrows(
                ResponseStatusException.class,
                () -> service.tuChoiLichHop(11, 3, "Giữ lịch cũ"));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("DE_XUAT", moi.getTrangThai());
        verify(email, never()).giuLichCu(any(), anyString());
    }

    @Test
    void traLaiDeXuatKhiLichCuKhongTheSuDung() {
        service.traLaiLichHop(11, 3, "Cần phòng khác");
        assertEquals("TU_CHOI", moi.getTrangThai());
        assertEquals("DA_XAC_NHAN", cu.getTrangThai());
        assertFalse(ThaoTacCuocHop.choXacNhanDoiLich(hop));
        verify(lichSu).ghiNhan(1, 11, null, 3, "LICH_HOP", "YEU_CAU_CHINH_SUA", "Cần phòng khác");
        verify(email).deXuatDoiLichKhongThanhCong(cu, "Cần phòng khác");
        verify(email, never()).giuLichCu(any(), anyString());
    }

    @Test
    void khongGuiLoiMoiMoiKhiPhongBaoTriVaLichDaDuyet() {
        hop.getDanhSachLichHop().remove(moi);
        YeuCauPheDuyet yeuCau = new YeuCauPheDuyet();
        yeuCau.setTrangThai(YeuCauPheDuyet.TrangThai.DA_DUYET);
        assertFalse(ThaoTacCuocHop.coLichMoiThamDu(hop, yeuCau));
        phongCu.setTrangThai("SAN_SANG");
        assertTrue(ThaoTacCuocHop.coLichMoiThamDu(hop, yeuCau));
    }
}
