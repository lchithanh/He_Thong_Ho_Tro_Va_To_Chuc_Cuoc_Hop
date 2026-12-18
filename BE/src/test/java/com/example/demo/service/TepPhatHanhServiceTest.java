package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import java.io.IOException;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

class TepPhatHanhServiceTest {
    private final CuocHopRepository hops = mock(CuocHopRepository.class);
    private final BienBanCuocHopRepository bienBan = mock(BienBanCuocHopRepository.class);
    private final KetLuanCuocHopRepository ketLuan = mock(KetLuanCuocHopRepository.class);
    private final PhanCongXuLyKeHoachService giao = mock(PhanCongXuLyKeHoachService.class);
    private final JdbcClient jdbc = mock(JdbcClient.class);
    private final CuocHop hop = mock(CuocHop.class);
    private final TepPhatHanhService service = new TepPhatHanhService(jdbc, hops, bienBan, ketLuan,
            mock(NguoiDungHienTaiService.class), giao, mock(CapNhatHoSoRealtime.class));

    private BienBanCuocHop chuanBi() {
        when(hops.findByIdForUpdate(7)).thenReturn(Optional.of(hop));
        when(hops.coQuyenDocVanBanDaPhatHanh(eq(7),eq(1),any(),any())).thenReturn(true);
        var bb = mock(BienBanCuocHop.class);
        when(bb.getTrangThai()).thenReturn("DA_PHAT_HANH");
        when(bienBan.findByCuocHop_CuocHopId(7)).thenReturn(Optional.of(bb));
        return bb;
    }

    @Test void khongDuocDocKhongTruyVanTep() {
        when(hops.findById(7)).thenReturn(Optional.of(hop));
        var e = assertThrows(ResponseStatusException.class, () -> service.tai(7,"bien-ban",1,1));
        assertEquals(403,e.getStatusCode().value());
        verifyNoInteractions(jdbc);
    }

    @Test void thanhVienKhongDuocTaiLen() {
        chuanBi();
        var e = assertThrows(ResponseStatusException.class, () -> service.luu(7,"bien-ban",1,1,null));
        assertEquals(403,e.getStatusCode().value());
        verifyNoInteractions(jdbc);
    }

    @Test void khongTaiLenBanCuHoacDaThuHoi() {
        var bb = chuanBi();
        when(giao.laThuKyDuocBanGiaoHoSo(hop,1)).thenReturn(true);
        when(bb.getLichSuSauPhatHanh()).thenReturn(LichSuVanBanPhatHanh.ghi(null,"A","B",null,1,"Lan",
                new LichSuVanBanPhatHanh.Lan(2,"THU_HOI","Sai","A",null,1,"Lan","2026-12-12")));
        for (int v : new int[]{1,2}) {
            var e = assertThrows(ResponseStatusException.class, () -> service.luu(7,"bien-ban",1,v,null));
            assertEquals(409,e.getStatusCode().value());
        }
        verifyNoInteractions(jdbc);
    }

    @Test void giuNguyenByteVaChanTepSaiDinhDang() throws IOException {
        byte[] data = "%PDF-1.7\ncontent\n%%EOF\n".getBytes();
        assertArrayEquals(data,TepPhatHanhService.kiemTraPdf(new MockMultipartFile("tep","A.PDF","application/pdf",data)));
        for (var ten : new String[]{"a.docx","../a.pdf","a.pdf.exe"})
            assertThrows(ResponseStatusException.class, () -> TepPhatHanhService.kiemTraPdf(new MockMultipartFile("tep",ten,"",data)));
        assertThrows(ResponseStatusException.class, () -> TepPhatHanhService.kiemTraPdf(
                new MockMultipartFile("tep","a.pdf","application/pdf","not pdf".getBytes())));
    }
    @Test void thieuKhoPdfTraTrangThaiChuaCauHinh() {
        var bb = chuanBi();
        when(bb.getBienBanId()).thenReturn(11);
        when(hops.findById(7)).thenReturn(Optional.of(hop));
        when(jdbc.sql(anyString())).thenThrow(new org.springframework.jdbc.BadSqlGrammarException(
                "query", "SELECT", new java.sql.SQLException("Table 'quan_ly.tep_van_ban_phat_hanh' doesn't exist", "42S02", 1146)));
        var ds = service.danhSach(7,"bien-ban",1);
        assertFalse(ds.khoDaCauHinh());
        assertFalse(ds.duocTaiLen());
        assertTrue(ds.tep().isEmpty());
        assertEquals(1, ds.phienBan());
    }

    @Test void khongCheLoiSqlKhac() {
        var bb = chuanBi();
        when(bb.getBienBanId()).thenReturn(11);
        when(hops.findById(7)).thenReturn(Optional.of(hop));
        when(jdbc.sql(anyString())).thenThrow(new org.springframework.jdbc.BadSqlGrammarException(
                "query", "SELECT", new java.sql.SQLException("Unknown column 't.ten_tep'", "42S22", 1054)));
        assertThrows(org.springframework.jdbc.BadSqlGrammarException.class,
                () -> service.danhSach(7,"bien-ban",1));
    }

}
