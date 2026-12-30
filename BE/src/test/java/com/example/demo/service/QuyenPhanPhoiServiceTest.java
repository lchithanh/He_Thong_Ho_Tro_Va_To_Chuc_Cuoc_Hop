package com.example.demo.service;

import com.example.demo.entity.PhanPhoiHoSo;
import com.example.demo.repository.PhanPhoiHoSoRepository;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TheoDoi;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QuyenPhanPhoiServiceTest {
    @Mock private PhanPhoiHoSoRepository repository;
    @InjectMocks private QuyenPhanPhoiService service;

    @Test
    void capQuyenNoiBoLuuTheoDungPhienBan() {
        service.capNhat(7, "bien-ban", 3, 8, null, false, "dot-1");
        ArgumentCaptor<PhanPhoiHoSo> captor = ArgumentCaptor.forClass(PhanPhoiHoSo.class);
        verify(repository).save(captor.capture());
        PhanPhoiHoSo quyen = captor.getValue();
        assertEquals(7, quyen.getCuocHopId());
        assertEquals(8, quyen.getNguoiDungId());
        assertNull(quyen.getKhachMoiCuocHopId());
        assertEquals(3, quyen.getPhienBan());
        assertEquals("DA_CAP", quyen.getTrangThai());
        assertEquals("DANG_GUI", quyen.getTrangThaiEmail());
        assertNotNull(quyen.getNgayCap());

        when(repository.findByCuocHopIdAndLoaiVanBanAndPhienBanAndNguoiDungId(7, "bien-ban", 3, 8))
                .thenReturn(Optional.of(quyen));
        assertTrue(service.duocNhanNoiBo(7, 8, "bien-ban", 3));
        assertFalse(service.duocNhanNoiBo(7, 8, "bien-ban", 4));
        assertFalse(service.duocNhanKhach(7, 8, "bien-ban", 3));
    }

    @Test
    void thuHoiKhongXoaBanGhiVaKhongKhoiPhucKhiEmailVeMuon() {
        PhanPhoiHoSo quyen = taoQuyen(3, null, 30);
        quyen.setDotGuiEmail("dot-cu");
        quyen.setTrangThaiEmail("DANG_GUI");
        when(repository.findByCuocHopIdAndLoaiVanBanAndPhienBanAndKhachMoiCuocHopId(7, "bien-ban", 3, 30))
                .thenReturn(Optional.of(quyen));

        service.capNhat(7, "bien-ban", 3, null, 30, true, null);
        assertEquals("DA_THU_HOI", quyen.getTrangThai());
        assertNotNull(quyen.getNgayThuHoi());
        assertNull(quyen.getDotGuiEmail());
        assertFalse(service.duocNhanKhach(7, 30, "bien-ban", 3));

        when(repository.findByCuocHopIdAndDotGuiEmail(7, "dot-cu")).thenReturn(List.of(quyen));
        service.ghiEmail(7, "dot-cu", Map.of("kh-30", true));
        assertEquals("DA_THU_HOI", quyen.getTrangThai());
        verify(repository, times(1)).save(quyen);
    }

    @Test
    void capLaiCungPhienBanDungBanGhiCuVaCapNhatEmail() {
        PhanPhoiHoSo quyen = taoQuyen(3, null, 30);
        quyen.setPhanPhoiId(1L);
        quyen.setTrangThai("DA_THU_HOI");
        quyen.setNgayThuHoi(java.time.LocalDateTime.now());
        when(repository.findByCuocHopIdAndLoaiVanBanAndPhienBanAndKhachMoiCuocHopId(7, "bien-ban", 3, 30))
                .thenReturn(Optional.of(quyen));
        service.capNhat(7, "bien-ban", 3, null, 30, false, "dot-moi");
        assertEquals(1L, quyen.getPhanPhoiId());
        assertEquals("DA_CAP", quyen.getTrangThai());
        assertNull(quyen.getNgayThuHoi());

        when(repository.findByCuocHopIdAndDotGuiEmail(7, "dot-moi")).thenReturn(List.of(quyen));
        service.ghiEmail(7, "dot-moi", Map.of("kh-30", true));
        assertEquals("DA_GUI", quyen.getTrangThaiEmail());
        assertNull(quyen.getDotGuiEmail());
    }

    @Test
    void banMoiKhongKeThuaQuyenNhungGoiYLaiNguoiNhanCu() {
        PhanPhoiHoSo cu = taoQuyen(3, 8, null);
        when(repository.findByCuocHopIdAndLoaiVanBanAndPhienBan(7, "bien-ban", 3)).thenReturn(List.of(cu));
        service.hetHieuLuc(7, "bien-ban", 3);
        assertEquals("HET_HIEU_LUC", cu.getTrangThai());

        when(repository.findByCuocHopIdAndLoaiVanBanAndPhienBanLessThanOrderByPhienBanDesc(
                7, "bien-ban", 4)).thenReturn(List.of(cu));
        TheoDoi theoDoi = service.theoDoi(7, "bien-ban", 4);
        assertTrue(theoDoi.daCap().isEmpty());
        assertEquals(Set.of(8), theoDoi.lanTruoc());
    }

    @Test
    void khongChapNhanHaiLoaiNguoiNhanCungLuc() {
        assertThrows(IllegalArgumentException.class,
                () -> service.capNhat(7, "bien-ban", 3, 8, 30, false, null));
        assertThrows(IllegalArgumentException.class,
                () -> service.capNhat(7, "bien-ban", 3, null, null, false, null));
        verifyNoInteractions(repository);
    }

    private PhanPhoiHoSo taoQuyen(int ban, Integer noiBo, Integer khach) {
        PhanPhoiHoSo quyen = new PhanPhoiHoSo();
        quyen.setCuocHopId(7);
        quyen.setLoaiVanBan("bien-ban");
        quyen.setPhienBan(ban);
        quyen.setNguoiDungId(noiBo);
        quyen.setKhachMoiCuocHopId(khach);
        quyen.setTrangThai("DA_CAP");
        quyen.setTrangThaiEmail("KHONG_GUI");
        return quyen;
    }
}
