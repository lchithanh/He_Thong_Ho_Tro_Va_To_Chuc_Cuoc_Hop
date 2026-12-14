package com.example.demo.ai.service;

import com.example.demo.ai.client.AiGeminiClient;
import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiNguCanhCuocHop;
import com.example.demo.service.GhiChuCuocHopService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AiSoanThaoBienBanServiceTest {
    @Mock AiQuyenCuocHopService permissions;
    @Mock GhiChuCuocHopService notes;
    @Mock AiHoSoPhienAmService transcripts;
    @Mock AiNguCanhCuocHopService context;
    @Mock AiGeminiClient client;
    @Mock AiGeminiConfig config;
    @Mock JdbcClient jdbc;
    @InjectMocks AiSoanThaoBienBanService service;

    @Test
    void refusesToSendMeetingDataWithoutExplicitConsent() {
        assertThrows(ResponseStatusException.class,
                () -> service.taoDuThao(10, 20, false));
        verifyNoInteractions(permissions, notes, transcripts, context, client, jdbc);
    }

    @Test
    void onlyCreatesMinutesDraftAfterMeetingHasEnded() {
        when(context.lay(10, 20)).thenReturn(new AiNguCanhCuocHop(
                10, "Họp thử", "DANG_DIEN_RA", null, null,
                null, null, 0, 0, 0, 0, List.of()));

        assertThrows(ResponseStatusException.class,
                () -> service.taoDuThao(10, 20, true));

        verify(permissions).kiemTra(10, 20);
        verify(context).lay(10, 20);
        verifyNoInteractions(notes, transcripts, client, jdbc);
    }
}
