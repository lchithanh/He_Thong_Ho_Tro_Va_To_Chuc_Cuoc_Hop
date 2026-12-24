package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.user.SimpUserRegistry;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.NguoiDungVaiTroRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

class NguoiNhanHuyLichTest {
    private final ThanhVienCuocHopRepository thanhVien = mock(ThanhVienCuocHopRepository.class);
    private final YeuCauPheDuyetRepository yeuCau = mock(YeuCauPheDuyetRepository.class);
    private final ApplicationEventPublisher suKien = mock(ApplicationEventPublisher.class);
    private final CapNhatHoSoRealtime realtime = new CapNhatHoSoRealtime(
            mock(SimpMessagingTemplate.class),
            suKien,
            thanhVien,
            yeuCau,
            mock(SimpUserRegistry.class),
            mock(NguoiDungVaiTroRepository.class));

    @Test
    void lichDaCongBoBaoChuTriThuKyNguoiDeXuatNguoiDuyetVaLoiMoiConHieuLuc() {
        CuocHop hop = hop();
        LichHop lich = new LichHop();
        lich.setNguoiDeXuat(nguoi(3));
        lich.setNguoiXacNhan(nguoi(4));
        when(thanhVien.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(
                        List
                                .of(
                                        tv(3, "THU_KY", "DA_XAC_NHAN"),
                                        tv(5, "THAM_DU", "CHO_PHAN_HOI"),
                                        tv(6, "THAM_DU", "DA_XAC_NHAN"),
                                        tv(7, "THAM_DU", "TU_CHOI"),
                                        tv(8, "THAM_DU", "DA_HUY")));
        var ids = realtime.nguoiNhanCapNhatLich(hop, lich, true);
        assertEquals(Set.of(1, 2, 3, 4, 5, 6, 9), ids);
        assertFalse(ids.contains(7));
        assertFalse(ids.contains(8));
        verifyNoInteractions(suKien);
    }

    @Test
    void lichNhapChuaCongBoKhongBaoNguoiMoi() {
        CuocHop hop = hop();
        assertEquals(Set.of(1, 2, 3, 9), realtime.nguoiNhanCapNhatLich(hop, null, false));
    }

    private CuocHop hop() {
        CuocHop hop = new CuocHop();
        hop.setCuocHopId(10);
        hop.setNguoiDeXuat(nguoi(1));
        hop.setNguoiChuTri(nguoi(2));
        hop.setThuKyCuocHop(nguoi(3));
        when(thanhVien.findByCuocHop_CuocHopIdAndVaiTroTaiCuocHop(10, "THU_KY"))
                .thenReturn(List.of(tv(3, "THU_KY", "DA_XAC_NHAN")));
        YeuCauPheDuyet yc = new YeuCauPheDuyet();
        yc.setNguoiTrinh(nguoi(3));
        yc.setNguoiDuyet(nguoi(9));
        when(
                yeuCau
                        .findByCuocHop_CuocHopIdAndLoaiYeuCauOrderByThoiGianTrinhDescYeuCauPheDuyetIdDesc(
                                10,
                                YeuCauPheDuyet.LoaiYeuCau.KE_HOACH_CUOC_HOP))
                .thenReturn(List.of(yc));
        return hop;
    }

    private static ThanhVienCuocHop tv(int id, String vaiTro, String trangThai) {
        ThanhVienCuocHop tv = new ThanhVienCuocHop();
        ThanhVienCuocHopId khoa = new ThanhVienCuocHopId();
        khoa.setCuocHopId(10);
        khoa.setNguoiDungId(id);
        tv.setId(khoa);
        tv.setNguoiDung(nguoi(id));
        tv.setVaiTroTaiCuocHop(vaiTro);
        tv.setTrangThaiMoi(trangThai);
        return tv;
    }

    private static NguoiDung nguoi(int id) {
        NguoiDung nguoi = new NguoiDung();
        nguoi.setNguoiDungId(id);
        return nguoi;
    }
}
