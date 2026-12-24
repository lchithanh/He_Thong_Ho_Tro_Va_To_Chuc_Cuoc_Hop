package com.example.demo.ai.service;

import com.example.demo.ai.repository.AiPhienAmRepository;
import com.example.demo.ai.repository.AiGhiAmRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiNguonPhienAmServiceTest {
    private final AiQuyenCuocHopService permissions = mock(AiQuyenCuocHopService.class);
    private final AiPhienAmRepository transcripts = mock(AiPhienAmRepository.class);
    private final AiGhiAmRepository recordings = mock(AiGhiAmRepository.class);
    private final AiNguonPhienAmService service = new AiNguonPhienAmService(
            permissions,
            transcripts,
            recordings);

    private void setup(String edited, LocalDateTime consent) {
        when(transcripts.danhSach(170))
                .thenReturn(
                        List
                                .of(
                                        new AiPhienAmRepository.PhienAm(
                                                2,
                                                5,
                                                "model",
                                                "goc",
                                                edited,
                                                2)));
        when(recordings.tep(170, 5))
                .thenReturn(
                        Optional
                                .of(
                                        new AiGhiAmRepository.Tep("file", "audio/mp4", consent)));
    }

    @Test
    void prefersEdited() {
        setup("sua", LocalDateTime.now());
        var result = service.lay(170, 6, 2, 2);
        assertTrue(result.daHieuChinh());
        assertEquals("sua", result.noiDung());
    }

    @Test
    void usesOriginal() {
        setup(null, LocalDateTime.now());
        assertEquals("goc", service.lay(170, 6, 2, 2).noiDung());
    }

    @Test
    void rejectsStale() {
        setup("sua", LocalDateTime.now());
        assertEquals(
                409,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.lay(170, 6, 2, 1)).getStatusCode().value());
        verifyNoInteractions(recordings);
    }

    @Test
    void rejectsMissingConsent() {
        setup(null, null);
        assertEquals(
                409,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.lay(170, 6, 2, 2)).getStatusCode().value());
    }

    @Test
    void rejectsUnauthorizedBeforeRead() {
        doThrow(new ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN))
                .when(permissions)
                .kiemTra(170, 17);
        assertThrows(ResponseStatusException.class, () -> service.lay(170, 17, 2, 2));
        verifyNoInteractions(transcripts, recordings);
    }
}
