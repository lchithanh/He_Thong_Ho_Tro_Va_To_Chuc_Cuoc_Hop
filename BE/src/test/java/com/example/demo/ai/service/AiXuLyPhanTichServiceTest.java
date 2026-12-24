package com.example.demo.ai.service;

import com.example.demo.ai.client.AiGeminiClient;
import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.ai.dto.AiNguCanhCuocHop;
import com.example.demo.ai.dto.AiYeuCauPhanTich;
import com.example.demo.ai.exception.AiGeminiException;
import com.example.demo.ai.repository.AiKetQuaPhanTichRepository;
import com.example.demo.ai.prompt.AiPhanTichPrompt;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AiXuLyPhanTichServiceTest {

    private static final int HOP_ID = 170;
    private static final int USER_ID = 6;
    private static final int PHIEN_AM_ID = 2;
    private static final int PHIEN_BAN = 3;
    private static final String MODEL = "gemini-analysis-test";

    private static final String VALID_RESPONSE = """
        {
          "duThao": {
            "tomTat": "Tóm tắt cuộc họp",
            "thaoLuan": ["Nội dung thảo luận"],
            "quyetDinhDuKien": [],
            "vanDeTonDong": [],
            "thongTinCanDoiChieu": ["Cần xác nhận kết quả"],
            "nhiemVu": [],
            "thongTinThieu": []
          },
          "soLieu": {
            "tongMoiKhiBatDau": 10,
            "coMatKhiBatDau": 8
          }
        }
        """;

    private AiNguonPhienAmService source;
    private AiNguCanhCuocHopService context;
    private AiGeminiClient client;
    private AiGeminiConfig config;
    private AiKetQuaPhanTichRepository repository;

    private AiXuLyPhanTichService service;

    private AiYeuCauPhanTich input;
    private AiNguCanhCuocHop snapshot;

    @BeforeEach
    void setUp() {
        source = mock(AiNguonPhienAmService.class);
        context = mock(AiNguCanhCuocHopService.class);
        client = mock(AiGeminiClient.class);
        config = mock(AiGeminiConfig.class);
        repository = mock(AiKetQuaPhanTichRepository.class);

        service = new AiXuLyPhanTichService(
                source,
                context,
                client,
                config,
                new AiKiemTraKetQuaService(),
                repository,
                new AiKiemTraSoLieuService(),
                new AiDoiChieuService());

        input = new AiYeuCauPhanTich(
                HOP_ID,
                PHIEN_AM_ID,
                PHIEN_BAN,
                true,
                "Nội dung phiên âm đã hiệu chỉnh.");

        snapshot = taoNguCanh("Cuộc họp kiểm tra", 10);

        when(source.lay(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN))
                .thenReturn(input);

        when(context.lay(HOP_ID, USER_ID))
                .thenReturn(snapshot);

        when(config.enabled()).thenReturn(true);
        when(config.apiKey()).thenReturn("test-api-key");
        when(config.analysisModel()).thenReturn(MODEL);
    }

    private AiNguCanhCuocHop taoNguCanh(String tieuDe, int tongMoi) {
        return new AiNguCanhCuocHop(
                HOP_ID,
                tieuDe,
                "DANG_DIEN_RA",
                LocalDateTime.of(2026, 12, 14, 8, 0),
                null,
                10,
                8,
                tongMoi,
                8,
                0,
                0,
                List.of());
    }

    private AiGeminiResult ketQuaHopLe() {
        return new AiGeminiResult(
                MODEL,
                VALID_RESPONSE,
                100,
                50,
                150);
    }

    private void mockGeminiThanhCong() {
        when(client.generate(eq(MODEL), anyList()))
                .thenReturn(ketQuaHopLe());
    }

    @Test
    void shouldAnalyzeAndSaveSuccessfully() {
        mockGeminiThanhCong();
        when(
                repository
                        .luu(
                                eq(HOP_ID),
                                eq(USER_ID),
                                anyString(),
                                anyString()))
                .thenReturn(123);

        var result = service
                .phanTich(
                        HOP_ID,
                        USER_ID,
                        PHIEN_AM_ID,
                        PHIEN_BAN);

        assertEquals(123, result.ketQuaAiId());
        assertEquals("Tóm tắt cuộc họp", result.hoSo().ketQua().tomTat());
        assertEquals(10, result.hoSo().soLieu().tongMoiKhiBatDau());
        assertEquals(8, result.hoSo().soLieu().coMatKhiBatDau());
        assertEquals(AiPhanTichPrompt.VERSION, result.hoSo().promptVersion());

        verify(client).generate(eq(MODEL), anyList());
        verify(repository)
                .luu(
                        eq(HOP_ID),
                        eq(USER_ID),
                        contains("Nội dung phiên âm đã hiệu chỉnh."),
                        anyString());
    }

    @Test
    void shouldRejectWhenTranscriptChangesDuringAnalysis() {
        mockGeminiThanhCong();

        var changed = new AiYeuCauPhanTich(
                HOP_ID,
                PHIEN_AM_ID,
                PHIEN_BAN + 1,
                true,
                "Nội dung phiên âm đã thay đổi.");

        when(source.lay(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN))
                .thenReturn(input, changed);

        var error = assertThrows(
                ResponseStatusException.class,
                () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never())
                .luu(
                        anyInt(),
                        anyInt(),
                        anyString(),
                        anyString());
    }

    @Test
    void shouldRejectWhenMeetingContextChangesDuringAnalysis() {
        mockGeminiThanhCong();

        var changed = taoNguCanh("Cuộc họp đã thay đổi", 10);

        when(context.lay(HOP_ID, USER_ID))
                .thenReturn(snapshot, changed);

        var error = assertThrows(
                ResponseStatusException.class,
                () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never())
                .luu(
                        anyInt(),
                        anyInt(),
                        anyString(),
                        anyString());
    }

    @Test
    void shouldRejectInvalidGeminiJson() {
        when(client.generate(eq(MODEL), anyList()))
                .thenReturn(
                        new AiGeminiResult(
                                MODEL,
                                "Đây không phải JSON hợp lệ",
                                10,
                                10,
                                20));

        assertThrows(
                AiGeminiException.class,
                () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

        verify(repository, never())
                .luu(
                        anyInt(),
                        anyInt(),
                        anyString(),
                        anyString());
    }

    @Test
    void shouldRejectWhenAiIsDisabled() {
        when(config.enabled()).thenReturn(false);

        var error = assertThrows(
                ResponseStatusException.class,
                () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, error.getStatusCode());
        verifyNoInteractions(client, repository);
    }

    @Test
    void shouldReleaseMeetingLockAfterGeminiFailure() {
        when(client.generate(eq(MODEL), anyList()))
                .thenThrow(new AiGeminiException("Gemini unavailable", 503))
                .thenReturn(ketQuaHopLe());

        when(
                repository
                        .luu(
                                eq(HOP_ID),
                                eq(USER_ID),
                                anyString(),
                                anyString()))
                .thenReturn(124);

        assertThrows(
                AiGeminiException.class,
                () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

        var retry = assertDoesNotThrow(
                () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

        assertEquals(124, retry.ketQuaAiId());
        verify(client, times(2)).generate(eq(MODEL), anyList());
        verify(repository, times(1))
                .luu(
                        eq(HOP_ID),
                        eq(USER_ID),
                        anyString(),
                        anyString());
    }

    // 7. Hai yêu cầu cùng cuộc họp không được phân tích đồng thời.
    @Test
    void shouldRejectConcurrentAnalysisForSameMeeting() throws Exception {
        var geminiStarted = new CountDownLatch(1);
        var releaseGemini = new CountDownLatch(1);

        when(client.generate(eq(MODEL), anyList())).thenAnswer(invocation -> {
            geminiStarted.countDown();

            if (!releaseGemini.await(5, TimeUnit.SECONDS)) {
                throw new AssertionError("Gemini test không được giải phóng");
            }

            return ketQuaHopLe();
        });

        when(
                repository
                        .luu(
                                eq(HOP_ID),
                                eq(USER_ID),
                                anyString(),
                                anyString()))
                .thenReturn(125);

        var executor = Executors.newSingleThreadExecutor();

        try {
            var firstRequest = executor
                    .submit(
                            () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

            assertTrue(
                    geminiStarted.await(5, TimeUnit.SECONDS),
                    "Yêu cầu đầu tiên chưa đi đến Gemini");

            var error = assertThrows(
                    ResponseStatusException.class,
                    () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

            assertEquals(HttpStatus.CONFLICT, error.getStatusCode());

            releaseGemini.countDown();

            var result = firstRequest.get(5, TimeUnit.SECONDS);
            assertEquals(125, result.ketQuaAiId());

            verify(client, times(1)).generate(eq(MODEL), anyList());
            verify(repository, times(1))
                    .luu(
                            eq(HOP_ID),
                            eq(USER_ID),
                            anyString(),
                            anyString());
        } finally {
            releaseGemini.countDown();
            executor.shutdownNow();
        }
    }

    // 8. API Key rỗng phải từ chối trước khi gọi Gemini.
    @Test
    void shouldRejectWhenApiKeyIsBlank() {
        when(config.apiKey()).thenReturn("   ");

        var error = assertThrows(
                ResponseStatusException.class,
                () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, error.getStatusCode());
        verifyNoInteractions(client, repository);
    }

    // 9. JSON đúng cú pháp nhưng sai cấu trúc phải bị từ chối.
    @Test
    void shouldRejectGeminiJsonWithInvalidEnvelopeStructure() {
        List<String> invalidResponses = List
                .of(
                        """
            {"duThao": {}}
            """,
                        """
            {"soLieu": {}}
            """,
                        """
            {"duThao": {}, "soLieu": {}, "extra": true}
            """);

        for (String response : invalidResponses) {
            when(client.generate(eq(MODEL), anyList()))
                    .thenReturn(new AiGeminiResult(MODEL, response, 10, 10, 20));

            assertThrows(
                    AiGeminiException.class,
                    () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));
        }

        verify(client, times(3)).generate(eq(MODEL), anyList());
        verify(repository, never())
                .luu(
                        anyInt(),
                        anyInt(),
                        anyString(),
                        anyString());
    }

    // 10. Phản hồi vượt giới hạn 200.000 ký tự không được xử lý/lưu.
    @Test
    void shouldRejectGeminiResponseExceedingMaximumLength() {
        String oversizedResponse = "x".repeat(200001);

        when(client.generate(eq(MODEL), anyList()))
                .thenReturn(
                        new AiGeminiResult(
                                MODEL,
                                oversizedResponse,
                                10,
                                10,
                                20));

        assertThrows(
                AiGeminiException.class,
                () -> service.phanTich(HOP_ID, USER_ID, PHIEN_AM_ID, PHIEN_BAN));

        verify(client).generate(eq(MODEL), anyList());
        verify(repository, never())
                .luu(
                        anyInt(),
                        anyInt(),
                        anyString(),
                        anyString());
    }
}
