package com.example.demo.service;

import com.example.demo.repository.KhoHoSoRepository;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;

class KhoHoSoServiceTest {
    final ThanhVienCuocHopService tv = mock(ThanhVienCuocHopService.class);
    final JdbcClient jdbc = mock(JdbcClient.class);
    final KhoHoSoService kho = new KhoHoSoService(tv, new KhoHoSoRepository(jdbc));

    @Test
    void kiemTraQuyenTruocKhiDocLichSu() {
        when(tv.layPhongHop(1, 2)).thenThrow(new IllegalStateException());
        assertThrows(IllegalStateException.class, () -> kho.lichSu(1, 2));
        verifyNoInteractions(jdbc);
    }

    @Test
    void phanBietXemVaTai() {
        var stmt = mock(JdbcClient.StatementSpec.class, RETURNS_SELF);
        when(jdbc.sql(anyString())).thenReturn(stmt);
        kho.ghi(1, 2, "a.docx", true);
        kho.ghi(1, 2, "b.xlsx", false);
        verify(stmt).params(2, "XEM_TRUOC", 1, "a.docx");
        verify(stmt).params(2, "TAI_XUONG", 1, "b.xlsx");
        verify(stmt, times(2)).update();
    }
}
