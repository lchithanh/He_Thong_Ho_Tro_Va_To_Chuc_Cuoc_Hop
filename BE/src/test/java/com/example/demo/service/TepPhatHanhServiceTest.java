package com.example.demo.service;

import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import java.io.IOException;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

class TepPhatHanhServiceTest {
    private final CuocHopRepository hops = mock(CuocHopRepository.class);
    private final BienBanCuocHopRepository bienBan = mock(BienBanCuocHopRepository.class);
    private final KetLuanCuocHopRepository ketLuan = mock(KetLuanCuocHopRepository.class);
    private final PhanCongXuLyKeHoachService giao = mock(PhanCongXuLyKeHoachService.class);
    private final TepDieuChinhVanBanService kho = mock(TepDieuChinhVanBanService.class);
    private final NguoiDungHienTaiService taiKhoan = mock(NguoiDungHienTaiService.class);
    private final NguoiDung nguoi = mock(NguoiDung.class);
    private final CapNhatHoSoRealtime realtime = mock(CapNhatHoSoRealtime.class);
    private final CuocHop hop = mock(CuocHop.class);
    private final TepPhatHanhService service = new TepPhatHanhService(
            hops,
            bienBan,
            ketLuan,
            taiKhoan,
            giao,
            realtime,
            kho);

    private BienBanCuocHop chuanBi() {
        when(hop.getCuocHopId()).thenReturn(7);
        when(hops.findByIdForUpdate(7)).thenReturn(Optional.of(hop));
        when(hops.findById(7)).thenReturn(Optional.of(hop));
        when(taiKhoan.layTaiKhoanHoatDong(1)).thenReturn(nguoi);
        when(nguoi.getHoTen()).thenReturn("Lan");
        when(hops.coQuyenDocVanBanDaPhatHanh(eq(7), eq(1), any(), any())).thenReturn(true);
        var bb = new BienBanCuocHop();
        bb.setTrangThai("DA_PHAT_HANH");
        bb.setTieuDe("Biên bản");
        bb.setNoiDungChinhThuc("Nội dung");
        when(bienBan.findByCuocHop_CuocHopId(7)).thenReturn(Optional.of(bb));
        return bb;
    }

    @Test
    void coTenTrongCuocHopVanCanQuyenVaKhongDuocTaiBanCu() {
        var bb = chuanBi();
        var moi = new LichSuVanBanPhatHanh.Lan(2, "THAY_THE", null, "A", "C", 1, "Lan", null);
        String ls = LichSuVanBanPhatHanh.ghi(null, "A", "B", null, 1, "Lan", moi);
        bb.setLichSuSauPhatHanh(ls);
        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> service.danhSach(7, "bien-ban", 1)).getStatusCode().value());

        when(giao.duocNhanVanBan(hop, 1, ls)).thenReturn(true);
        assertEquals(2, service.danhSach(7, "bien-ban", 1).phienBan());
        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> service.tai(7, "bien-ban", 1, 1)).getStatusCode().value());

        when(giao.duocNhanVanBan(hop, 1, ls)).thenReturn(false);
        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> service.tai(7, "bien-ban", 1, 2)).getStatusCode().value());
        verifyNoInteractions(kho);
    }

    @Test
    void khongDuocDocKhongTruyVanTep() {
        when(hops.findById(7)).thenReturn(Optional.of(hop));
        var e = assertThrows(ResponseStatusException.class, () -> service.tai(7, "bien-ban", 1, 1));
        assertEquals(403, e.getStatusCode().value());
        verifyNoInteractions(kho);
    }

    @Test
    void thanhVienKhongDuocTaiLen() {
        chuanBi();
        var e = assertThrows(
                ResponseStatusException.class,
                () -> service.luu(7, "bien-ban", 1, 1, null));
        assertEquals(403, e.getStatusCode().value());
        verifyNoInteractions(kho);
    }

    @Test
    void khongTaiLenBanCuHoacDaThuHoi() {
        var bb = chuanBi();
        when(giao.laThuKyDuocBanGiaoHoSo(hop, 1)).thenReturn(true);
        bb
                .setLichSuSauPhatHanh(
                        LichSuVanBanPhatHanh
                                .ghi(
                                        null,
                                        "A",
                                        "B",
                                        null,
                                        1,
                                        "Lan",
                                        new LichSuVanBanPhatHanh.Lan(
                                                2,
                                                "THU_HOI",
                                                "Sai",
                                                "A",
                                                null,
                                                1,
                                                "Lan",
                                                "2026-12-12")));
        for (int v : new int[] { 1, 2 }) {
            var e = assertThrows(
                    ResponseStatusException.class,
                    () -> service.luu(7, "bien-ban", 1, v, null));
            assertEquals(409, e.getStatusCode().value());
        }
        verifyNoInteractions(kho);
    }

    @Test
    void giuNguyenByteVaChanTepSaiDinhDang() throws IOException {
        byte[] data = "%PDF-1.7\ncontent\n%%EOF\n".getBytes();
        assertArrayEquals(
                data,
                TepPhatHanhService
                        .kiemTraPdf(
                                new MockMultipartFile("tep", "A.PDF", "application/pdf", data)));
        for (var ten : new String[] { "a.docx", "../a.pdf", "a.pdf.exe" })
            assertThrows(
                    ResponseStatusException.class,
                    () -> TepPhatHanhService
                            .kiemTraPdf(new MockMultipartFile("tep", ten, "", data)));
        assertThrows(
                ResponseStatusException.class,
                () -> TepPhatHanhService
                        .kiemTraPdf(
                                new MockMultipartFile(
                                        "tep",
                                        "a.pdf",
                                        "application/pdf",
                                        "not pdf".getBytes())));
    }

    private final byte[] pdf = "%PDF-1.7\ncontent\n%%EOF\n".getBytes();

    private MockMultipartFile file() {
        return new MockMultipartFile("tep", "A.pdf", "application/pdf", pdf);
    }

    @Test
    void khoTaiLieuSanSangNgayCaKhiChuaCoPdf() {
        chuanBi();
        when(giao.laThuKyDuocBanGiaoHoSo(hop, 1)).thenReturn(true);
        var ds = service.danhSach(7, "bien-ban", 1);
        assertTrue(ds.khoDaCauHinh());
        assertTrue(ds.duocTaiLen());
        assertTrue(ds.tep().isEmpty());
        assertEquals(1, ds.phienBan());
        verifyNoInteractions(kho);
    }

    @Test
    void bienBanLuuBangKhoTaiLieuVaGiuPdfKhiThuHoi() throws IOException {
        var bb = chuanBi();
        when(giao.laThuKyDuocBanGiaoHoSo(hop, 1)).thenReturn(true);
        var meta = new LichSuVanBanPhatHanh.Tep(99, "A.pdf", "hash");
        var tep = file();
        when(kho.luu(hop, nguoi, "bien-ban", tep)).thenReturn(meta);
        service.luu(7, "bien-ban", 1, 1, tep);
        var ls = LichSuVanBanPhatHanh.doc(bb.getLichSuSauPhatHanh());
        assertEquals(1, ls.size());
        assertEquals(meta, ls.getFirst().pdfChinhThuc().tep());
        assertNull(ls.getFirst().tep());
        assertEquals("Nội dung", ls.getFirst().noiDung());
        var ds = service.danhSach(7, "bien-ban", 1);
        assertFalse(ds.duocTaiLen());
        assertEquals("A.pdf", ds.tep().getFirst().tenTep());
        assertEquals("Lan", ds.tep().getFirst().nguoiTai());
        var e = assertThrows(
                ResponseStatusException.class,
                () -> service.luu(7, "bien-ban", 1, 1, tep));
        assertEquals(409, e.getStatusCode().value());
        verify(kho, times(1)).luu(hop, nguoi, "bien-ban", tep);
        verify(realtime).baoCuocHop(hop, 1);

        bb
                .setLichSuSauPhatHanh(
                        LichSuVanBanPhatHanh
                                .ghi(
                                        bb.getLichSuSauPhatHanh(),
                                        "Biên bản",
                                        "Nội dung",
                                        null,
                                        1,
                                        "Lan",
                                        new LichSuVanBanPhatHanh.Lan(
                                                2,
                                                "THU_HOI",
                                                "Sai",
                                                "Biên bản",
                                                null,
                                                1,
                                                "Lan",
                                                "2026-12-18")));
        assertFalse(service.danhSach(7, "bien-ban", 1).duocTaiLen());
        when(kho.tai(7, "bien-ban", meta))
                .thenReturn(new LuuTaiLieuCuocHopResponses.TepTaiLieu("A.pdf", pdf));
        assertArrayEquals(pdf, service.tai(7, "bien-ban", 1, 1));
        assertEquals(
                404,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.taiChoKhach(hop, "bien-ban", 1)).getStatusCode().value());
        assertEquals(
                404,
                assertThrows(ResponseStatusException.class, () -> service.tai(7, "bien-ban", 1, 2))
                        .getStatusCode()
                        .value());
    }

    @Test
    void ketLuanGiuTepQuyetDinhRiengVoiPdfChinhThuc() throws IOException {
        chuanBi();
        when(hop.getNguoiChuTri()).thenReturn(nguoi);
        when(nguoi.getNguoiDungId()).thenReturn(1);
        var kl = new KetLuanCuocHop();
        kl.setTrangThai("DA_PHAT_HANH");
        kl.setTieuDe("Kết luận");
        kl.setNoiDung("Nội dung cũ");
        var quyetDinh = new LichSuVanBanPhatHanh.Tep(77, "dinh-chinh.docx", "hash1");
        kl
                .setLichSuSauPhatHanh(
                        LichSuVanBanPhatHanh
                                .ghi(
                                        null,
                                        "Kết luận",
                                        "Nội dung cũ",
                                        null,
                                        1,
                                        "Lan",
                                        new LichSuVanBanPhatHanh.Lan(
                                                2,
                                                "DINH_CHINH",
                                                "Sửa",
                                                "Kết luận",
                                                "Nội dung mới",
                                                1,
                                                "Lan",
                                                "2026-12-18",
                                                quyetDinh)));
        when(ketLuan.findByCuocHop_CuocHopId(7)).thenReturn(Optional.of(kl));
        var meta = new LichSuVanBanPhatHanh.Tep(88, "A.pdf", "hash2");
        var tep = file();
        when(kho.luu(hop, nguoi, "ket-luan", tep)).thenReturn(meta);
        service.luu(7, "ket-luan", 1, 2, tep);
        var moc = LichSuVanBanPhatHanh.doc(kl.getLichSuSauPhatHanh()).getLast();
        assertEquals(2, moc.phienBan());
        assertEquals(quyetDinh, moc.tep());
        assertEquals(meta, moc.pdfChinhThuc().tep());
        assertEquals("Nội dung mới", moc.noiDung());
        assertEquals(2, service.danhSach(7, "ket-luan", 1).tep().getFirst().phienBan());
    }

    @Test
    void lichSuJsonCuVanDocDuoc() {
        var data = "[{\"phienBan\":1,\"thaoTac\":\"PHAT_HANH\",\"tieuDe\":\"A\",\"noiDung\":\"B\"}]";
        var moc = LichSuVanBanPhatHanh.doc(data).getFirst();
        assertEquals(1, moc.phienBan());
        assertNull(moc.pdfChinhThuc());
    }
}
