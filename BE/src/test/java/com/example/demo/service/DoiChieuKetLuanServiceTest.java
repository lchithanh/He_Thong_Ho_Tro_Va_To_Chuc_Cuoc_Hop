package com.example.demo.service;

import com.example.demo.dto.response.DoiChieuKetLuanResponses;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;

class DoiChieuKetLuanServiceTest {
    private static final String BQ = "Biểu quyết #7: Kế hoạch\n4/5 người đã bỏ phiếu\n- Đồng ý: 4 phiếu\nPhương án dẫn đầu: Đồng ý";
    private static final String BC = "Bầu chọn #8: Vòng 1\n4/5 cử tri đã bỏ phiếu\n- An: 3 lượt chọn — được chọn\n- Bình: 1 lượt chọn\nKết quả cuối đã chốt";

    private GoiYKetQuaBienBanResponses.GoiY bq(boolean batThuong) {
        return new GoiYKetQuaBienBanResponses.GoiY(
                "BQ-7",
                "BIEU_QUYET",
                "Kế hoạch",
                "4/5",
                "Đồng ý",
                BQ,
                List.of(),
                batThuong);
    }

    private GoiYKetQuaBienBanResponses.GoiY bc() {
        return new GoiYKetQuaBienBanResponses.GoiY(
                "BC-8",
                "BAU_CHON",
                "Vòng 1",
                "4/5",
                "Đã chốt",
                BC,
                List.of(),
                false);
    }

    @Test
    void khoiChuanKhopNguonVaChapNhanCrLf() {
        var ds = DoiChieuKetLuanService
                .soSanh(
                        (BQ + "\n\n" + BC).replace("\n", "\r\n"),
                        List.of(bq(false), bc()));
        assertEquals(
                List.of("KHOP", "KHOP"),
                ds.stream().map(DoiChieuKetLuanResponses.Muc::trangThai).toList());
        assertFalse(ds.stream().anyMatch(DoiChieuKetLuanResponses.Muc::chan));
    }

    @Test
    void vanGiuDuocKhoiNguonKhiTrinhSoanTaoChenDongTrong() {
        var noiDung = BQ.replace("\n", "\n\n");
        var muc = DoiChieuKetLuanService.soSanh(noiDung, List.of(bq(false))).getFirst();
        assertEquals("KHOP", muc.trangThai());
        assertFalse(muc.chan());
    }

    @Test
    void nhanKhoiCoMaNguonTroLy() {
        var ds = DoiChieuKetLuanService
                .soSanh(
                        "[BQ-7] " + BQ + "\n\n[BC-8] " + BC,
                        List.of(bq(false), bc()));
        assertEquals(
                List.of("KHOP", "KHOP"),
                ds.stream().map(DoiChieuKetLuanResponses.Muc::trangThai).toList());
        assertTrue(
                DoiChieuKetLuanService
                        .soSanh(
                                "[BQ-7] " + BQ.replace("4 phiếu", "5 phiếu"),
                                List.of(bq(false)))
                        .getFirst()
                        .chan());
    }

    @Test
    void chanSaiSoPhieuVaPhuongAn() {
        for (String sai : List
                .of(
                        BQ.replace("4 phiếu", "5 phiếu"),
                        BQ.replace("4/5", "5/5"),
                        BQ.replace("dẫn đầu: Đồng ý", "dẫn đầu: Không đồng ý"))) {
            assertTrue(DoiChieuKetLuanService.soSanh(sai, List.of(bq(false))).getFirst().chan());
        }
    }

    @Test
    void chanSoLuotChonVaNguoiDuocChonSai() {
        for (String sai : List
                .of(
                        BC.replace("3 lượt", "2 lượt"),
                        BC.replace("Bình: 1 lượt chọn", "Bình: 1 lượt chọn — được chọn"))) {
            assertTrue(DoiChieuKetLuanService.soSanh(sai, List.of(bc())).getFirst().chan());
        }
    }

    @Test
    void chapNhanBoSungCauDanVaDienGiaiTrongKhoiKetQua() {
        String boSung = "Các thành viên đã trao đổi và thống nhất cách thức triển khai.\n";
        String noiDung = BQ.replace("4/5 người đã bỏ phiếu", boSung + "4/5 người đã bỏ phiếu")
                + "\nThư ký bổ sung câu chuyển ý theo văn phong hành chính.\n\n" + BC
                + "\nNội dung diễn giải không làm thay đổi số liệu đã chốt.";
        var ds = DoiChieuKetLuanService.soSanh(noiDung, List.of(bq(false), bc()));
        assertEquals(
                List.of("KHOP", "KHOP"),
                ds.stream().map(DoiChieuKetLuanResponses.Muc::trangThai).toList());
        assertFalse(ds.stream().anyMatch(DoiChieuKetLuanResponses.Muc::chan));
    }

    @Test
    void vanBanTuDoKhongBiChanChiViKhacCauChu() {
        var muc = DoiChieuKetLuanService
                .soSanh("Thống nhất triển khai kế hoạch.", List.of(bq(false)))
                .getFirst();
        assertEquals("CAN_XAC_MINH", muc.trangThai());
        assertTrue(muc.chan(), "Nguồn chưa đối chiếu chính xác phải chặn trình duyệt");
        assertTrue(DoiChieuKetLuanService.soSanh("Nội dung khác", List.of()).isEmpty());
    }

    @Test
    void chanNguonBatThuongHoacChuaChot() {
        assertTrue(DoiChieuKetLuanService.soSanh(BQ, List.of(bq(true))).getFirst().chan());
        assertTrue(
                DoiChieuKetLuanService
                        .soSanh("Bầu chọn #99: Chưa chốt", List.of())
                        .getFirst()
                        .chan());
    }

    @Test
    void khongChoTrinhNeuNguonChuaDuocDoiChieuChinhXac() {
        var hop = new CuocHop();
        hop.setCuocHopId(1);
        var bb = new BienBanCuocHop();
        bb.setTrangThai("DA_PHE_DUYET");
        var repo = mock(BienBanCuocHopRepository.class);
        var goiY = mock(GoiYKetQuaBienBanService.class);
        when(repo.findByCuocHop_CuocHopId(1)).thenReturn(Optional.of(bb));
        when(goiY.tongHopKetQua(1)).thenReturn(List.of(bq(false)));
        var service = new DoiChieuKetLuanService(
                mock(CuocHopRepository.class),
                repo,
                mock(KetLuanCuocHopRepository.class),
                mock(QuyenKetLuanService.class),
                goiY);

        assertThrows(
                ResponseStatusException.class,
                () -> service.kiemTraBatBuoc(hop, "Thống nhất triển khai kế hoạch."));
        assertDoesNotThrow(() -> service.kiemTraBatBuoc(hop, BQ));
    }

    @Test
    void chanTrinhKetLuanCoChuoiKyTuLapBatThuong() {
        var hop = new CuocHop();
        hop.setCuocHopId(1);
        var bb = new BienBanCuocHop();
        bb.setTrangThai("DA_PHE_DUYET");
        var repo = mock(BienBanCuocHopRepository.class);
        var goiY = mock(GoiYKetQuaBienBanService.class);
        when(repo.findByCuocHop_CuocHopId(1)).thenReturn(Optional.of(bb));
        when(goiY.tongHopKetQua(1)).thenReturn(List.of());
        var service = new DoiChieuKetLuanService(
                mock(CuocHopRepository.class),
                repo,
                mock(KetLuanCuocHopRepository.class),
                mock(QuyenKetLuanService.class),
                goiY);

        assertThrows(
                ResponseStatusException.class,
                () -> service.kiemTraBatBuoc(hop, "[GC-79] aaaaaaaaaaaaaaaaaa"));
    }

    @Test
    void batBuocBienBanDaPheDuyetHoacPhatHanh() {
        var hop = new CuocHop();
        hop.setCuocHopId(1);
        var bb = new BienBanCuocHop();
        bb.setTrangThai("NHAP");
        var repo = mock(BienBanCuocHopRepository.class);
        var goiY = mock(GoiYKetQuaBienBanService.class);
        when(repo.findByCuocHop_CuocHopId(1)).thenReturn(Optional.of(bb));
        when(goiY.tongHopKetQua(1)).thenReturn(List.of());
        var service = new DoiChieuKetLuanService(
                mock(CuocHopRepository.class),
                repo,
                mock(KetLuanCuocHopRepository.class),
                mock(QuyenKetLuanService.class),
                goiY);
        assertThrows(ResponseStatusException.class, () -> service.kiemTraBatBuoc(hop, "Kết luận"));
        bb.setTrangThai("DA_PHE_DUYET");
        assertDoesNotThrow(() -> service.kiemTraBatBuoc(hop, "Kết luận"));
        bb.setTrangThai("DA_PHAT_HANH");
        assertDoesNotThrow(() -> service.kiemTraBatBuoc(hop, "Kết luận"));
    }
}
