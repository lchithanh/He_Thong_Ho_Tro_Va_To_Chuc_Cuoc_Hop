package com.example.demo.service;

import com.example.demo.dto.request.DongHoSoCuocHopRequests;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class DongHoSoCuocHopServiceTest {
    private final CuocHopRepository hops = mock(CuocHopRepository.class);
    private final BienBanCuocHopRepository bb = mock(BienBanCuocHopRepository.class);
    private final KetLuanCuocHopRepository kl = mock(KetLuanCuocHopRepository.class);
    private final BieuQuyetRepository bq = mock(BieuQuyetRepository.class);
    private final BauChonService bc = mock(BauChonService.class);
    private final LichSuPheDuyetRepository ls = mock(LichSuPheDuyetRepository.class);
    private final LichSuPheDuyetService ghi = mock(LichSuPheDuyetService.class);
    private final CapNhatHoSoRealtime realtime = mock(CapNhatHoSoRealtime.class);
    private final PhanCongXuLyKeHoachService giao = mock(PhanCongXuLyKeHoachService.class);
    private final DongHoSoCuocHopService service = new DongHoSoCuocHopService(
            hops,
            bb,
            kl,
            bq,
            bc,
            ls,
            ghi,
            mock(NguoiDungHienTaiService.class),
            giao,
            mock(ThongBaoService.class),
            realtime);

    @BeforeEach
    void setup() {
        var hop = new CuocHop();
        hop.setCuocHopId(7);
        hop.setTrangThai("DA_KET_THUC");
        var chuTri = new NguoiDung();
        chuTri.setNguoiDungId(1);
        hop.setNguoiChuTri(chuTri);
        // ID biên bản do JPA sinh, không có setter. Giả lập giá trị đọc từ DB.
        var bienBan = mock(BienBanCuocHop.class);
        when(bienBan.getBienBanId()).thenReturn(12);
        when(bienBan.getTrangThai()).thenReturn("DA_PHAT_HANH");
        var ketLuan = new KetLuanCuocHop();
        ketLuan.setKetLuanId(13);
        ketLuan.setTrangThai("DA_PHAT_HANH");
        when(hops.findById(7)).thenReturn(Optional.of(hop));
        when(hops.findByIdForUpdate(7)).thenReturn(Optional.of(hop));
        when(bb.findByCuocHop_CuocHopId(7)).thenReturn(Optional.of(bienBan));
        when(kl.findByCuocHop_CuocHopId(7)).thenReturn(Optional.of(ketLuan));
        when(bq.findByCuocHop_CuocHopIdAndTrangThaiOrderByBieuQuyetIdAsc(7, "DANG_MO"))
                .thenReturn(List.of());
        when(bc.layVongCanXuLy(7)).thenReturn(List.of());
        when(bc.layDeCuDangMo(7)).thenReturn(List.of());
        when(ls.findByCuocHop_CuocHopId(7)).thenReturn(List.of());
        when(realtime.nguoiDocVanBan(hop)).thenReturn(new NguoiDung[0]);
    }

    @Test
    void chiDongKhiDaPhatHanhCaHaiVaDungPhien() {
        var tt = service.xem(7, 1);
        assertEquals("SAN_SANG_DONG", tt.trangThai());
        assertTrue(tt.duocDong());
        service.xuLy(7, 1, "dong", new DongHoSoCuocHopRequests.YeuCau(tt.phienKiemTra(), null));
        verify(ghi).ghiNhan(7, null, null, 1, "CUOC_HOP", "DONG_HO_SO", "BB=12:1;KL=13:1");
    }

    @Test
    void thanhVienKhongDuocDongVaNguoiNgoaiKhongDuocXem() {
        assertEquals(
                403,
                assertThrows(ResponseStatusException.class, () -> service.xuLy(7, 2, "dong", null))
                        .getStatusCode()
                        .value());
        assertEquals(
                403,
                assertThrows(ResponseStatusException.class, () -> service.xem(7, 2))
                        .getStatusCode()
                        .value());
        verifyNoInteractions(ghi);
    }

    @Test
    void hoSoThieuVanBanHoacPhienCuKhongDuocDong() {
        when(kl.findByCuocHop_CuocHopId(7)).thenReturn(Optional.empty());
        var tt = service.xem(7, 1);
        assertFalse(tt.duocDong());
        assertEquals(
                409,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service
                                .xuLy(
                                        7,
                                        1,
                                        "dong",
                                        new DongHoSoCuocHopRequests.YeuCau(
                                                tt.phienKiemTra(),
                                                null)))
                        .getStatusCode()
                        .value());
        assertEquals(
                409,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service
                                .xuLy(
                                        7,
                                        1,
                                        "dong",
                                        new DongHoSoCuocHopRequests.YeuCau("cu", null)))
                        .getStatusCode()
                        .value());
        verifyNoInteractions(ghi);
    }

    @Test
    void thayDoiPhienBanSauDongCanXacNhanLai() {
        assertEquals(
                "DA_DONG",
                DongHoSoCuocHopService
                        .trangThai(true, "DONG_HO_SO", "BB=12:1;KL=13:1", "BB=12:1;KL=13:1"));
        assertEquals(
                "CAN_DONG_LAI",
                DongHoSoCuocHopService
                        .trangThai(true, "DONG_HO_SO", "BB=12:1;KL=13:1", "BB=12:2;KL=13:1"));
        assertEquals(
                "CAN_DONG_LAI",
                DongHoSoCuocHopService
                        .trangThai(false, "DONG_HO_SO", "BB=12:1;KL=13:1", "BB=12:1;KL=13:1"));
        assertEquals(
                "SAN_SANG_DONG",
                DongHoSoCuocHopService.trangThai(true, "MO_LAI_HO_SO", "lý do", "BB=12:1;KL=13:1"));
    }
}
