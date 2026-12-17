package com.example.demo.service;

import com.example.demo.dto.response.KetQuaBieuQuyetResponse;
import com.example.demo.entity.CuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class GoiYKetQuaBienBanServiceTest {
    @Test
    void tongHopDaDongVaDaChotKhongTietLoLyDoCaNhan() {
        var hopRepo = mock(CuocHopRepository.class);
        var bbRepo = mock(BienBanCuocHopRepository.class);
        var quyen = mock(QuyenBienBanService.class);
        var bq = mock(BieuQuyetService.class);
        var bc = mock(BauChonService.class);
        var hop = new CuocHop();
        hop.setTrangThai("DA_KET_THUC");
        when(hopRepo.findById(1)).thenReturn(Optional.of(hop));
        when(bbRepo.findByCuocHop_CuocHopId(1)).thenReturn(Optional.empty());
        var k = new KetQuaBieuQuyetResponse(3,"DA_DONG", 5, 4, 1, false,
                List.of(new KetQuaBieuQuyetResponse.KetQuaLuaChon(1,"Đồng ý",3),
                        new KetQuaBieuQuyetResponse.KetQuaLuaChon(2,"Không đồng ý",1)), null, List.of("Riêng tư"), "CONG_KHAI", null);
        when(bq.layTongHopDaDong(1)).thenReturn(List.of(new BieuQuyetService.TongHopDaDong("Kế hoạch","TAN_THANH",k)));
        var v = new BauChonService.Vong(4, 2, null, 1, 1, 1, "DA_CHOT", "EXACT_N", null);
        when(bc.layTongHopDaChot(1)).thenReturn(List.of(new BauChonService.TongHopVong("Bầu đại diện",v,
                List.of(new BauChonService.UngVien(1,"Nguyễn A",3,"DUOC_CHON")),
                new BauChonService.ThongKeVong(5,4),true,false)));
        var ds = new GoiYKetQuaBienBanService(hopRepo,bbRepo,quyen,bq,bc, mock(com.example.demo.repository.NghiSuCuocHopRepository.class)).layGoiY(1,2);
        verify(quyen).kiemTraQuyenSoan(hop,2);
        assertEquals(2,ds.size());
        assertTrue(ds.get(0).noiDung().contains("4/5"));
        assertFalse(ds.get(0).noiDung().contains("Riêng tư"));
        assertTrue(ds.get(1).noiDung().contains("được chọn"));
        assertTrue(ds.get(0).canhBao().isEmpty());
    }

    @Test
    void khongChoChenKetQuaKhiBieuQuyetVaBauChonChuaCoPhieu() {
        var hopRepo = mock(CuocHopRepository.class);
        var bbRepo = mock(BienBanCuocHopRepository.class);
        var quyen = mock(QuyenBienBanService.class);
        var bq = mock(BieuQuyetService.class);
        var bc = mock(BauChonService.class);
        var hop = new CuocHop();
        hop.setTrangThai("DA_KET_THUC");
        when(hopRepo.findById(2)).thenReturn(Optional.of(hop));
        when(bbRepo.findByCuocHop_CuocHopId(2)).thenReturn(Optional.empty());

        var ketQua = new KetQuaBieuQuyetResponse(8, "DA_DONG", 4, 0, null, false,
                List.of(new KetQuaBieuQuyetResponse.KetQuaLuaChon(1, "Đồng ý", 0)),
                null, List.of(), "CONG_KHAI", null);
        when(bq.layTongHopDaDong(2)).thenReturn(List.of(
                new BieuQuyetService.TongHopDaDong("Thông qua kế hoạch", "TAN_THANH", ketQua)));
        var vong = new BauChonService.Vong(9, 2, null, 1, 1, 1, "DA_CHOT", "EXACT_N", null);
        when(bc.layTongHopDaChot(2)).thenReturn(List.of(
                new BauChonService.TongHopVong("Bầu đại diện", vong,
                        List.of(new BauChonService.UngVien(1, "Nguyễn A", 0, "CHUA_DU_DIEU_KIEN")),
                        new BauChonService.ThongKeVong(4, 0), false, false)));

        var ds = new GoiYKetQuaBienBanService(hopRepo, bbRepo, quyen, bq, bc, mock(com.example.demo.repository.NghiSuCuocHopRepository.class)).layGoiY(2, 3);

        assertEquals(2, ds.size());
        assertTrue(ds.get(0).batThuong());
        assertTrue(ds.get(0).canhBao().stream().anyMatch(s -> s.contains("Chưa ghi nhận phiếu nào")));
        assertTrue(ds.get(1).batThuong());
        assertTrue(ds.get(1).canhBao().stream().anyMatch(s -> s.contains("Chưa ghi nhận lượt chọn nào")));
    }


    @Test
    void chuongTrinhChuaThucHienKhongDuocCoiLaThongQua() {
        var repo = mock(com.example.demo.repository.NghiSuCuocHopRepository.class);
        var muc = new com.example.demo.entity.NghiSuCuocHop();
        muc.setNghiSuId(10);
        muc.setThuTu(1);
        muc.setTieuDe("Kế hoạch tuần");
        muc.setTrangThai(QuyTacNghiSu.CHUA);
        when(repo.findByCuocHopIdOrderByThuTuAsc(2)).thenReturn(List.of(muc));
        var service = new GoiYKetQuaBienBanService(mock(CuocHopRepository.class), mock(BienBanCuocHopRepository.class),
                mock(QuyenBienBanService.class), mock(BieuQuyetService.class), mock(BauChonService.class), repo);
        var ds = service.tongHopChuongTrinh(2);
        assertEquals("NGHI_SU", ds.getFirst().loai());
        assertTrue(ds.getFirst().noiDung().contains("Chưa thực hiện"));
        assertFalse(ds.getFirst().canhBao().isEmpty());
    }
}
