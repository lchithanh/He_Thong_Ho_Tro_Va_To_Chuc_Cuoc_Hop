package com.example.demo.ai.service;

import com.example.demo.ai.repository.AiKetQuaPhanTichRepository;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.Optional;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

class AiLichSuPhanTichServiceTest {
    private final AiQuyenCuocHopService permissions = mock(AiQuyenCuocHopService.class);
    private final AiKetQuaPhanTichRepository repository = mock(AiKetQuaPhanTichRepository.class);
    private final AiLichSuPhanTichService service = new AiLichSuPhanTichService(
            permissions,
            repository);

    @Test
    void forbiddenBeforeRead() {
        doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN))
                .when(permissions)
                .kiemTra(170, 17);
        assertThrows(ResponseStatusException.class, () -> service.danhSach(170, 17, 0));
        verifyNoInteractions(repository);
    }

    @Test
    void invalidPage() {
        assertEquals(
                400,
                assertThrows(ResponseStatusException.class, () -> service.danhSach(170, 6, -1))
                        .getStatusCode()
                        .value());
        verifyNoInteractions(repository);
    }

    @Test
    void missingScopedDetail() {
        when(repository.chiTiet(170, 5)).thenReturn(Optional.empty());
        assertEquals(
                404,
                assertThrows(ResponseStatusException.class, () -> service.chiTiet(170, 6, 5))
                        .getStatusCode()
                        .value());
    }

    @Test
    void validDetail() {
        when(repository.chiTiet(170, 5))
                .thenReturn(
                        Optional
                                .of(
                                        new AiKetQuaPhanTichRepository.ChiTiet(
                                                5,
                                                "{\"phienBan\":2}",
                                                null)));
        assertEquals(2, service.chiTiet(170, 6, 5).hoSo().get("phienBan").asInt());
    }
}
