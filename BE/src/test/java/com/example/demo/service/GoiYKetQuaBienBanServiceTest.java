package com.example.demo.service;

import com.example.demo.model.BieuQuyetModel;
import com.example.demo.model.BauChonModel;
import com.example.demo.dto.response.BauChonResponses;
import com.example.demo.dto.response.DoiChieuKetLuanResponses;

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
        var k = new KetQuaBieuQuyetResponse(
                3,
                "DA_DONG",
                5,
                4,
                1,
                false,
                List
                        .of(
                                new KetQuaBieuQuyetResponse.KetQuaLuaChon(1, "Đồng ý", 3),
                                new KetQuaBieuQuyetResponse.KetQuaLuaChon(2, "Không đồng ý", 1)),
                null,
                List.of("Riêng tư"),
                "CONG_KHAI",
                null);
        when(bq.layTongHopDaDong(1))
                .thenReturn(List.of(new BieuQuyetModel.TongHopDaDong("Kế hoạch", "TAN_THANH", k)));
        var v = new BauChonResponses.Vong(4, 2, null, 1, 1, 1, "DA_CHOT", "EXACT_N", null);
        when(bc.layTongHopDaChot(1))
                .thenReturn(
                        List
                                .of(
                                        new BauChonModel.TongHopVong(
                                                "Bầu đại diện",
                                                v,
                                                List
                                                        .of(
                                                                new BauChonResponses.UngVien(
                                                                        1,
                                                                        "Nguyễn A",
                                                                        3,
                                                                        "DUOC_CHON")),
                                                new BauChonResponses.ThongKeVong(5, 4),
                                                true,
                                                false)));
        var ds = new GoiYKetQuaBienBanService(hopRepo, bbRepo, quyen, bq, bc).layGoiY(1, 2);
        verify(quyen).kiemTraQuyenSoan(hop, 2);
        assertEquals(2, ds.size());
        assertTrue(ds.get(0).noiDung().contains("4/5"));
        assertFalse(ds.get(0).noiDung().contains("Riêng tư"));
        assertTrue(ds.get(1).noiDung().contains("được chọn"));
        assertTrue(ds.get(0).canhBao().isEmpty());
    }

    @Test
    void ghiNhanBieuQuyetKhongCoPhieuNhungChanBauChonDaChotKhongCoPhieu() {
        var hopRepo = mock(CuocHopRepository.class);
        var bbRepo = mock(BienBanCuocHopRepository.class);
        var quyen = mock(QuyenBienBanService.class);
        var bq = mock(BieuQuyetService.class);
        var bc = mock(BauChonService.class);
        var hop = new CuocHop();
        hop.setTrangThai("DA_KET_THUC");
        when(hopRepo.findById(2)).thenReturn(Optional.of(hop));
        when(bbRepo.findByCuocHop_CuocHopId(2)).thenReturn(Optional.empty());

        var ketQua = new KetQuaBieuQuyetResponse(
                8,
                "DA_DONG",
                4,
                0,
                null,
                false,
                List.of(new KetQuaBieuQuyetResponse.KetQuaLuaChon(1, "Đồng ý", 0)),
                null,
                List.of(),
                "CONG_KHAI",
                null);
        when(bq.layTongHopDaDong(2))
                .thenReturn(
                        List
                                .of(
                                        new BieuQuyetModel.TongHopDaDong(
                                                "Thông qua kế hoạch",
                                                "TAN_THANH",
                                                ketQua)));
        var vong = new BauChonResponses.Vong(9, 2, null, 1, 1, 1, "DA_CHOT", "EXACT_N", null);
        when(bc.layTongHopDaChot(2))
                .thenReturn(
                        List
                                .of(
                                        new BauChonModel.TongHopVong(
                                                "Bầu đại diện",
                                                vong,
                                                List
                                                        .of(
                                                                new BauChonResponses.UngVien(
                                                                        1,
                                                                        "Nguyễn A",
                                                                        0,
                                                                        "CHUA_DU_DIEU_KIEN")),
                                                new BauChonResponses.ThongKeVong(4, 0),
                                                false,
                                                false)));

        var ds = new GoiYKetQuaBienBanService(hopRepo, bbRepo, quyen, bq, bc).layGoiY(2, 3);

        assertEquals(2, ds.size());
        assertFalse(ds.get(0).batThuong());
        assertTrue(ds.get(0).noiDung().contains("Kết quả biểu quyết: Không ghi nhận phiếu"));
        assertTrue(
                ds.get(0).canhBao().stream().anyMatch(s -> s.contains("Chưa ghi nhận phiếu nào")));
        assertTrue(ds.get(1).batThuong());
        assertTrue(
                ds
                        .get(1)
                        .canhBao()
                        .stream()
                        .anyMatch(s -> s.contains("Chưa ghi nhận lượt chọn nào")));
    }

    @Test
    void ghiNhanVongBauBiDungKhongSuyDienNguoiThang() {
        var bq = mock(BieuQuyetService.class);
        var bc = mock(BauChonService.class);
        var v = new BauChonResponses.Vong(
                12,
                3,
                null,
                1,
                1,
                1,
                "DA_HUY",
                "EXACT_N",
                "Không đủ cử tri");
        when(bc.layTongHopDaChot(1))
                .thenReturn(
                        List
                                .of(
                                        new BauChonModel.TongHopVong(
                                                "Bầu đại diện",
                                                v,
                                                List
                                                        .of(
                                                                new BauChonResponses.UngVien(
                                                                        1,
                                                                        "Ứng viên A",
                                                                        0,
                                                                        null)),
                                                new BauChonResponses.ThongKeVong(0, 0),
                                                false,
                                                false)));
        var ds = new GoiYKetQuaBienBanService(
                mock(CuocHopRepository.class),
                mock(BienBanCuocHopRepository.class),
                mock(QuyenBienBanService.class),
                bq,
                bc).tongHopKetQua(1);
        assertFalse(ds.getFirst().batThuong());
        assertTrue(ds.getFirst().noiDung().contains("Lý do dừng: Không đủ cử tri"));
        assertFalse(ds.getFirst().noiDung().contains("— được chọn"));
    }

    @Test
    void bienBanGhiNhanCaPhienKhongDuTyLeVaPhienLaiThanhCong() {
        var bq = mock(BieuQuyetService.class);
        var bc = mock(BauChonService.class);
        var goc = new KetQuaBieuQuyetResponse(
                10,
                "DA_DONG",
                10,
                6,
                null,
                false,
                List.of(new KetQuaBieuQuyetResponse.KetQuaLuaChon(1, "Đồng ý", 6)),
                "KHONG_DU_DIEU_KIEN",
                List.of(),
                "CONG_KHAI",
                null,
                new java.math.BigDecimal("80"),
                false);
        var moi = new KetQuaBieuQuyetResponse(
                11,
                "DA_DONG",
                10,
                10,
                1,
                false,
                List
                        .of(
                                new KetQuaBieuQuyetResponse.KetQuaLuaChon(1, "Đồng ý", 8),
                                new KetQuaBieuQuyetResponse.KetQuaLuaChon(2, "Không đồng ý", 2)),
                "THONG_QUA",
                List.of(),
                "CONG_KHAI",
                null,
                new java.math.BigDecimal("80"),
                true);
        when(bq.layTongHopDaDong(1))
                .thenReturn(
                        List
                                .of(
                                        new BieuQuyetModel.TongHopDaDong(
                                                "Nghị quyết",
                                                "TAN_THANH",
                                                goc,
                                                null,
                                                11),
                                        new BieuQuyetModel.TongHopDaDong(
                                                "Nghị quyết",
                                                "TAN_THANH",
                                                moi,
                                                10,
                                                null)));
        var ds = new GoiYKetQuaBienBanService(
                mock(CuocHopRepository.class),
                mock(BienBanCuocHopRepository.class),
                mock(QuyenBienBanService.class),
                bq,
                bc).tongHopKetQua(1);
        assertFalse(ds.get(0).batThuong());
        assertFalse(ds.get(1).batThuong());
        assertTrue(ds.get(0).noiDung().contains("Lịch sử; đã biểu quyết lại tại #11"));
        assertTrue(ds.get(1).noiDung().contains("Biểu quyết lại từ phiên #10"));
        String noiDung = ds.get(0).noiDung() + "\n\n" + ds.get(1).noiDung();
        assertTrue(DoiChieuBienBanService.soSanh(noiDung, ds).duocTrinh());
        assertTrue(
                DoiChieuKetLuanService
                        .soSanh(noiDung, ds)
                        .stream()
                        .noneMatch(DoiChieuKetLuanResponses.Muc::chan));
        assertFalse(
                DoiChieuBienBanService
                        .soSanh(noiDung.replace("tại #11", "tại #99"), ds)
                        .duocTrinh());
    }
}
