
package com.example.demo.ai.service;

import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.ai.exception.AiGeminiException;
import com.example.demo.ai.repository.AiGhiAmRepository;
import com.example.demo.ai.repository.AiPhienAmRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiXuLyPhienAmServiceTest {

    private static final int HOP = 170;
    private static final int ID = 5;
    private static final int USER = 6;

    private AiQuyenCuocHopService permissions;
    private AiGhiAmRepository recordings;
    private AiPhienAmRepository transcripts;
    private AiLuuTruGhiAmService storage;
    private AiPhienAmService gemini;
    private AiGeminiConfig config;

    private AiXuLyPhienAmService service;

    @BeforeEach
    void setUp() {

        permissions = mock(AiQuyenCuocHopService.class);
        recordings = mock(AiGhiAmRepository.class);
        transcripts = mock(AiPhienAmRepository.class);
        storage = mock(AiLuuTruGhiAmService.class);
        gemini = mock(AiPhienAmService.class);
        config = mock(AiGeminiConfig.class);

        service = new AiXuLyPhienAmService(
                permissions,
                recordings,
                transcripts,
                storage,
                gemini,
                config
        );
    }

    private void mockRecording(boolean consent) {

        var file = new AiGhiAmRepository.Tep(
                "test-recording",
                "audio/mp4",
                consent ? LocalDateTime.now() : null
        );

        when(recordings.tep(HOP, ID))
                .thenReturn(Optional.of(file));
    }

    private void enableAi() {

        when(config.enabled()).thenReturn(true);

        when(config.apiKey())
                .thenReturn("fake-test-key");
    }

    @Test
    void shouldReuseExistingTranscription() {

        mockRecording(true);

        var existing = new AiPhienAmRepository.PhienAm(
                2,
                ID,
                "gemini-transcribe-1",
                "Nội dung gốc",
                "Nội dung hiệu chỉnh",
                2
        );

        when(transcripts.daCoPhienAm(HOP, ID))
                .thenReturn(true);

        when(transcripts.danhSach(HOP))
                .thenReturn(List.of(existing));

        var result = service.phienAm(HOP, ID, USER);

        assertEquals(1, result.size());
        assertEquals(2, result.getFirst().phienBan());

        assertEquals(
                "Nội dung hiệu chỉnh",
                result.getFirst().noiDungHieuChinh()
        );

        verifyNoInteractions(gemini, storage, config);

        verify(transcripts, never()).luu(
                anyInt(),
                anyInt(),
                anyInt(),
                any(AiGeminiResult.class)
        );
    }

    @Test
    void shouldRejectUnauthorizedUser() {

        doThrow(new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Không có quyền"
        )).when(permissions).kiemTra(HOP, 17);

        var error = assertThrows(
                ResponseStatusException.class,
                () -> service.phienAm(HOP, ID, 17)
        );

        assertEquals(
                HttpStatus.FORBIDDEN,
                error.getStatusCode()
        );

        verifyNoInteractions(
                recordings,
                transcripts,
                storage,
                gemini
        );
    }

    @Test
    void shouldRejectRecordingFromAnotherMeeting() {

        when(recordings.tep(HOP, ID))
                .thenReturn(Optional.empty());

        var error = assertThrows(
                ResponseStatusException.class,
                () -> service.phienAm(HOP, ID, USER)
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                error.getStatusCode()
        );

        verifyNoInteractions(gemini, storage);
    }

    @Test
    void shouldRejectWithoutConsent() {

        mockRecording(false);

        var error = assertThrows(
                ResponseStatusException.class,
                () -> service.phienAm(HOP, ID, USER)
        );

        assertEquals(
                HttpStatus.CONFLICT,
                error.getStatusCode()
        );

        verifyNoInteractions(gemini, storage);
    }

    @Test
    void shouldRejectWhenAiDisabled() {

        mockRecording(true);

        when(config.enabled()).thenReturn(false);

        var error = assertThrows(
                ResponseStatusException.class,
                () -> service.phienAm(HOP, ID, USER)
        );

        assertEquals(
                HttpStatus.SERVICE_UNAVAILABLE,
                error.getStatusCode()
        );

        verifyNoInteractions(gemini, storage);
    }

    @Test
    void shouldSaveNewTranscription() {

        mockRecording(true);
        enableAi();

        byte[] audio = {1, 2, 3};

        var aiResult = new AiGeminiResult(
                "gemini-transcribe-1",
                "Nội dung phiên âm",
                100,
                20,
                120
        );

        when(storage.doc("test-recording"))
                .thenReturn(audio);

        when(gemini.phienAm(audio, "audio/mp4"))
                .thenReturn(aiResult);

        when(transcripts.luu(HOP, ID, USER, aiResult))
                .thenReturn(1);

        service.phienAm(HOP, ID, USER);

        verify(gemini, times(1))
                .phienAm(audio, "audio/mp4");

        verify(transcripts, times(1))
                .luu(HOP, ID, USER, aiResult);
    }

    @Test
    void shouldReleaseLockAfterFailure() {

        mockRecording(true);
        enableAi();

        byte[] audio = {1, 2, 3};

        var aiResult = new AiGeminiResult(
                "gemini-transcribe-1",
                "Nội dung phiên âm",
                100,
                20,
                120
        );

        when(storage.doc("test-recording"))
                .thenReturn(audio);

        when(gemini.phienAm(audio, "audio/mp4"))
                .thenThrow(new AiGeminiException(
                        "Gemini unavailable", 503
                ))
                .thenReturn(aiResult);

        when(transcripts.luu(HOP, ID, USER, aiResult))
                .thenReturn(1);

        assertThrows(
                AiGeminiException.class,
                () -> service.phienAm(HOP, ID, USER)
        );

        assertDoesNotThrow(
                () -> service.phienAm(HOP, ID, USER)
        );

        verify(gemini, times(2))
                .phienAm(audio, "audio/mp4");

        verify(transcripts, times(1))
                .luu(HOP, ID, USER, aiResult);
    }
}
