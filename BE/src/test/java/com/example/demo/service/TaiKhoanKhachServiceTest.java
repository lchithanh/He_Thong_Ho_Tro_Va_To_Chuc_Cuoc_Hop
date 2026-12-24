package com.example.demo.service;

import com.example.demo.repository.TaiKhoanKhachRepository;
import com.example.demo.repository.TaiKhoanKhachRepository.Credential;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TaiKhoanKhachServiceTest {
    private final TaiKhoanKhachRepository repo = mock(TaiKhoanKhachRepository.class);
    private final BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder(4);
    private final TaiKhoanKhachService service = new TaiKhoanKhachService(repo, bcrypt);
    private final String email = "guest@example.org";

    @Test
    void matKhauTamKhongCapPhienTruocKhiDoi() {
        when(repo.lock(email))
                .thenReturn(
                        Optional
                                .of(
                                        new Credential(
                                                7,
                                                bcrypt.encode("temporary"),
                                                LocalDateTime.now().plusHours(1),
                                                null)));
        var first = service.dangNhap(email, "temporary", null);
        assertTrue(first.doiMatKhau());
        assertNull(first.phien());
        verify(repo, never()).taoPhien(anyString(), anyInt());
        var result = service.dangNhap(email, "temporary", "mat-khau-moi-123");
        verify(repo).doi(argThat(v -> bcrypt.matches("mat-khau-moi-123", v)), eq(7));
        verify(repo).taoPhien(argThat(v -> v.length() == 64 && !v.equals(result.phien())), eq(7));
    }

    @Test
    void moiThemKhongDoiMatKhauDaDat() {
        when(repo.lock(email))
                .thenReturn(Optional.of(new Credential(7, bcrypt.encode("existing"), null, null)));
        assertNull(service.capTam(email));
        verify(repo, never()).capTam(anyString(), anyInt());
    }

    @Test
    void tuChoiMatKhauTamHetHan() {
        when(repo.lock(email))
                .thenReturn(
                        Optional
                                .of(
                                        new Credential(
                                                7,
                                                bcrypt.encode("expired"),
                                                LocalDateTime.now().minusHours(1),
                                                null)));
        assertThrows(ResponseStatusException.class, () -> service.dangNhap(email, "expired", null));
        verify(repo, never()).taoPhien(anyString(), anyInt());
    }
}
