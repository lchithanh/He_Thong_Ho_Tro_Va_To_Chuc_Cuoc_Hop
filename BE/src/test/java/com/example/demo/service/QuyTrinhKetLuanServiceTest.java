package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.TaiLieuCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

class QuyTrinhKetLuanServiceTest {
    private final CuocHopRepository hopRepo = mock(CuocHopRepository.class);
    private final KetLuanCuocHopRepository ketLuanRepo = mock(KetLuanCuocHopRepository.class);
    private final YeuCauPheDuyetRepository yeuCauRepo = mock(YeuCauPheDuyetRepository.class);
    private final NguoiDungHienTaiService nguoiDung = mock(NguoiDungHienTaiService.class);
    private final QuyenKetLuanService quyen = mock(QuyenKetLuanService.class);
    private final DoiChieuKetLuanService doiChieu = mock(DoiChieuKetLuanService.class);
    private final QuyTrinhKetLuanService service = new QuyTrinhKetLuanService(
            hopRepo,
            ketLuanRepo,
            mock(TaiLieuCuocHopRepository.class),
            yeuCauRepo,
            nguoiDung,
            quyen,
            doiChieu,
            mock(ThongBaoService.class),
            mock(LichSuPheDuyetService.class),
            mock(CapNhatHoSoRealtime.class));
    private final CuocHop hop = new CuocHop();
    private final KetLuanCuocHop kl = new KetLuanCuocHop();
    private final YeuCauPheDuyet yc = new YeuCauPheDuyet();

    @BeforeEach
    void setup() {
        hop.setCuocHopId(1);
        hop.setTrangThai("DA_KET_THUC");
        var chuTri = mock(NguoiDung.class);
        when(chuTri.getNguoiDungId()).thenReturn(2);
        hop.setNguoiChuTri(chuTri);
        kl.setCuocHop(hop);
        kl.setNoiDung("Nội dung");
        kl.setTrangThai("NHAP");
        yc.setCuocHop(hop);
        yc.setLoaiYeuCau(LoaiYeuCau.KET_LUAN);
        yc.setTrangThai(TrangThai.CHO_DUYET);
        yc.setGhiChuTrinh("Ghi chú gốc");
        when(hopRepo.findByIdForUpdate(1)).thenReturn(Optional.of(hop));
        when(ketLuanRepo.findByCuocHop_CuocHopId(1)).thenReturn(Optional.of(kl));
        when(yeuCauRepo.findByIdForUpdate(9)).thenReturn(Optional.of(yc));
    }

    @Test
    void chanTrinhDuyetKhiDoiChieuKhongHopLe() {
        doThrow(new ResponseStatusException(HttpStatus.CONFLICT))
                .when(doiChieu)
                .kiemTraBatBuoc(hop, "Nội dung");
        assertThrows(ResponseStatusException.class, () -> service.trinhDuyetKetLuan(1, null, 3));
        assertEquals("NHAP", kl.getTrangThai());
        verify(yeuCauRepo, never()).save(any());
    }

    @Test
    void chanPheDuyetVaPhatHanhKhiDoiChieuLoi() {
        doThrow(new ResponseStatusException(HttpStatus.CONFLICT))
                .when(doiChieu)
                .kiemTraBatBuoc(hop, "Nội dung");
        kl.setTrangThai("CHO_DUYET");
        assertThrows(
                ResponseStatusException.class,
                () -> service.xuLyDuyetKetLuan(1, 9, 2, "phe-duyet", null));
        assertEquals("CHO_DUYET", kl.getTrangThai());
        kl.setTrangThai("DA_DUYET");
        assertThrows(ResponseStatusException.class, () -> service.phatHanhKetLuan(1, 2));
        assertEquals("DA_DUYET", kl.getTrangThai());
    }

    @Test
    void traLaiKhongGhiDeGhiChuTrinhVaKhongBiChanBoiDoiChieu() {
        kl.setTrangThai("CHO_DUYET");
        service.xuLyDuyetKetLuan(1, 9, 2, "tra-lai", "Cần bổ sung");
        assertEquals("BI_TRA_LAI", kl.getTrangThai());
        assertEquals("Ghi chú gốc", yc.getGhiChuTrinh());
        verifyNoInteractions(doiChieu);
    }

    @Test
    void chuTriTrucTiepPhatHanhKetLuanDaDuyet() {
        kl.setTrangThai("DA_DUYET");

        var ketQua = service.phatHanhKetLuan(1, 2);

        assertSame(kl, ketQua);
        assertEquals("DA_PHAT_HANH", kl.getTrangThai());
        assertNotNull(kl.getNgayPhatHanh());
        var lichSu = LichSuVanBanPhatHanh.doc(kl.getLichSuSauPhatHanh());
        assertEquals(1, lichSu.size());
        assertEquals(2, lichSu.getFirst().nguoiDungId());
        verify(doiChieu).kiemTraBatBuoc(hop, "Nội dung");
    }

    @Test
    void tuChoiTrinhKhiBanGocKhacBanDaLuu() {
        kl.setTieuDe("Tiêu đề mới");
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.trinhDuyetKetLuan(1, null, 3, true, "Tiêu đề cũ", "Nội dung"))
                        .getStatusCode());
        assertEquals("NHAP", kl.getTrangThai());
        verify(yeuCauRepo, never()).save(any());
    }

    @Test
    void nguoiKhongPhaiChuTriKhongDuocDuyetHoacPhatHanh() {
        kl.setTrangThai("CHO_DUYET");
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.xuLyDuyetKetLuan(1, 9, 3, "phe-duyet", null))
                        .getStatusCode());
        kl.setTrangThai("DA_DUYET");
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.phatHanhKetLuan(1, 3)).getStatusCode());
        verifyNoInteractions(doiChieu);
    }
}
