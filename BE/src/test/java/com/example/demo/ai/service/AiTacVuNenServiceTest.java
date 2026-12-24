package com.example.demo.ai.service;

import com.example.demo.ai.dto.response.AiTacVuNenResponses;

import com.example.demo.ai.exception.AiGeminiException;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiTacVuNenServiceTest {
    private AiTacVuNenResponses.TacVu waitFor(AiTacVuNenService service, String state)
            throws Exception {
        for (int i = 0; i < 200; i++) {
            var j = service.xem(176, 1, "BIEN_BAN");
            if (j != null && state.equals(j.trangThai()))
                return j;
            Thread.sleep(10);
        }
        fail("Job did not reach " + state);
        return null;
    }

    @Test
    void startsInBackgroundDeduplicatesAndIsolatesUsers() throws Exception {
        var permission = mock(AiQuyenCuocHopService.class);
        var ws = mock(SimpMessagingTemplate.class);
        var service = new AiTacVuNenService(permission, ws);
        var release = new CountDownLatch(1);
        try {
            var first = service.gui(176, 1, "BIEN_BAN", "NHANH", () -> {
                try {
                    if (!release.await(5, TimeUnit.SECONDS))
                        throw new IllegalStateException("test timeout");
                } catch (InterruptedException ex) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException(ex);
                }
                return "draft";
            });
            assertEquals("CHO_XU_LY", first.trangThai());
            waitFor(service, "DANG_XU_LY");
            assertEquals(
                    first.id(),
                    service.gui(176, 1, "BIEN_BAN", "NHANH", () -> "duplicate").id());
            assertNull(service.xem(176, 2, "BIEN_BAN"));
            release.countDown();
            assertEquals("draft", waitFor(service, "HOAN_THANH").ketQua());
            verify(ws, timeout(1000))
                    .convertAndSendToUser("1", "/queue/cap-nhat", "AI_TAC_VU_HOAN_THANH");
        } finally {
            release.countDown();
            service.shutdown();
        }
    }

    @Test
    void keepsProviderFailureDetails() throws Exception {
        var service = new AiTacVuNenService(
                mock(AiQuyenCuocHopService.class),
                mock(SimpMessagingTemplate.class));
        try {
            service.gui(176, 1, "BIEN_BAN", "NHANH", () -> {
                throw new AiGeminiException("Vượt hạn mức", 429);
            });
            var err = waitFor(service, "LOI");
            assertEquals("AI_RATE_LIMIT", err.loi().get("code"));
            assertEquals(429, err.loi().get("providerStatus"));
            assertNull(err.ketQua());
        } finally {
            service.shutdown();
        }
    }
}
