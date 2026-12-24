package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import jakarta.persistence.EntityManager;
import java.io.IOException;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

class PhatHanhKemTepServiceTest {
    private final BienBanService bb = mock(BienBanService.class);
    private final KetLuanCuocHopService kl = mock(KetLuanCuocHopService.class);
    private final TepPhatHanhService kho = mock(TepPhatHanhService.class);
    private final EntityManager em = mock(EntityManager.class);
    private final PhatHanhKemTepService service = new PhatHanhKemTepService(bb, kl, kho, em);
    private final MockMultipartFile tep = new MockMultipartFile(
            "tep",
            "a.pdf",
            "application/pdf",
            "%PDF-1.7\ncontent\n%%EOF\n".getBytes());

    @Test
    void phatHanhBienBanVaLuuTepCungLuong() throws IOException {
        service.phatHanh(7, "bien-ban", 1, tep);
        var thuTu = inOrder(bb, em, kho);
        thuTu.verify(bb).phatHanhBienBan(7, 1);
        thuTu.verify(em).flush();
        thuTu.verify(kho).luu(7, "bien-ban", 1, 1, tep);
        verifyNoInteractions(kl);
    }

    @Test
    void phatHanhKetLuanVaLuuTepCungLuong() throws IOException {
        service.phatHanh(7, "ket-luan", 1, tep);
        var thuTu = inOrder(kl, em, kho);
        thuTu.verify(kl).phatHanhKetLuan(7, 1);
        thuTu.verify(em).flush();
        thuTu.verify(kho).luu(7, "ket-luan", 1, 1, tep);
        verifyNoInteractions(bb);
    }

    @Test
    void tepLoiKhongGoiPhatHanh() {
        var tepLoi = new MockMultipartFile("tep", "a.pdf", "application/pdf", "invalid".getBytes());
        assertThrows(
                ResponseStatusException.class,
                () -> service.phatHanh(7, "bien-ban", 1, tepLoi));
        verifyNoInteractions(bb, kl, em, kho);
    }

    @Test
    void phatHanhBiTuChoiKhongLuuTep() {
        when(bb.phatHanhBienBan(7, 1))
                .thenThrow(
                        new ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN));
        assertThrows(ResponseStatusException.class, () -> service.phatHanh(7, "bien-ban", 1, tep));
        verifyNoInteractions(kho, em, kl);
    }
}
