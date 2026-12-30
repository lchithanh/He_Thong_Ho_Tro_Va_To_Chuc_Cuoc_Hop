
package com.example.demo.ai.client;

import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.exception.AiGeminiException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import org.mockito.ArgumentCaptor;
import org.mockito.MockedStatic;

import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiGeminiClientTest {

    private static final String PRIMARY = "gemini-transcribe-1";

    private static final String FALLBACK = "gemini-3.5-transcribe";

    private static final List<Map<String, Object>> PARTS = List.of(Map.of("text", "Test"));

    private static final String SUCCESS_JSON = """
        {
          "candidates": [
            {
              "finishReason": "STOP",
              "content": {
                "parts": [
                  {"text": "Nội dung kiểm thử"}
                ]
              }
            }
          ],
          "usageMetadata": {
            "promptTokenCount": 100,
            "candidatesTokenCount": 20,
            "totalTokenCount": 120
          }
        }
        """;

    private static final String EMPTY_TRANSCRIPT_JSON = """
            {"candidates":[{"finishReason":"STOP"}]}
            """;

    private AiGeminiConfig config;
    private HttpClient http;
    private AiGeminiClient client;

    // ==================================================
    // 1. KHOI TAO DU LIEU KIEM THU
    // ==================================================

    @BeforeEach
    void setUp() {

        config = mock(AiGeminiConfig.class);
        http = mock(HttpClient.class);

        when(config.enabled())
                .thenReturn(true);

        when(config.apiKey())
                .thenReturn("fake-test-key");

        when(config.transcriptionModel())
                .thenReturn(PRIMARY);

        when(config.analysisModel())
                .thenReturn("gemini-3.8-flash");

        when(config.fallbackModelFor(PRIMARY))
                .thenReturn(FALLBACK);

        client = new AiGeminiClient(config, http);
    }

    // ==================================================
    // 2. TAO HTTP RESPONSE GIA LAP
    // ==================================================

    @SuppressWarnings("unchecked")
    private HttpResponse<String> response(
            int status,
            String body) {

        HttpResponse<String> result = mock(HttpResponse.class);

        when(result.statusCode())
                .thenReturn(status);

        when(result.body())
                .thenReturn(body);

        when(result.version())
                .thenReturn(HttpClient.Version.HTTP_1_1);

        return result;
    }

    // ==================================================
    // 3. KIEM THU PHAN HOI THANH CONG
    // ==================================================

    @Test
    void shouldReturnSuccessfulResult() throws Exception {

        // Tao response truoc khi thuc hien stubbing.
        var success = response(200, SUCCESS_JSON);

        when(
                http
                        .send(
                                any(HttpRequest.class),
                                any(HttpResponse.BodyHandler.class)))
                .thenReturn(success);

        var result = client.generate(PRIMARY, PARTS);

        assertEquals(PRIMARY, result.model());

        assertEquals(
                "Nội dung kiểm thử",
                result.text());

        assertEquals(100, result.promptTokens());
        assertEquals(20, result.outputTokens());
        assertEquals(120, result.totalTokens());

        verify(http, times(1))
                .send(
                        any(HttpRequest.class),
                        any(HttpResponse.BodyHandler.class));
    }

    // ==================================================
    // 4. KHONG RETRY CAC LOI KHONG TAM THOI
    // ==================================================

    @ParameterizedTest
    @ValueSource(ints = { 400, 401, 403, 404, 429 })
    void shouldNotRetryPermanentErrors(int status)
            throws Exception {

        var errorResponse = response(status, "{}");

        when(
                http
                        .send(
                                any(HttpRequest.class),
                                any(HttpResponse.BodyHandler.class)))
                .thenReturn(errorResponse);

        var error = assertThrows(
                AiGeminiException.class,
                () -> client.generate(PRIMARY, PARTS));

        assertEquals(
                status,
                error.providerStatus());

        verify(http, times(1))
                .send(
                        any(HttpRequest.class),
                        any(HttpResponse.BodyHandler.class));
    }

    // ==================================================
    // 5. RETRY MODEL CHINH
    // ==================================================

    @Test
    void shouldRetryPrimaryModel() throws Exception {

        var temporaryError = response(503, "{}");

        var success = response(200, SUCCESS_JSON);

        when(
                http
                        .send(
                                any(HttpRequest.class),
                                any(HttpResponse.BodyHandler.class)))
                .thenReturn(
                        temporaryError,
                        success);

        try (MockedStatic<AiGeminiRetryPolicy> policy = mockStatic(
                AiGeminiRetryPolicy.class,
                CALLS_REAL_METHODS)) {

            policy
                    .when(
                            AiGeminiRetryPolicy::pauseBeforeRetry)
                    .thenAnswer(invocation -> null);

            var result = client
                    .generate(
                            PRIMARY,
                            PARTS);

            assertEquals(
                    PRIMARY,
                    result.model());

            verify(http, times(2))
                    .send(
                            any(HttpRequest.class),
                            any(HttpResponse.BodyHandler.class));

            policy
                    .verify(
                            AiGeminiRetryPolicy::pauseBeforeRetry,
                            times(1));

            policy
                    .verify(
                            AiGeminiRetryPolicy::pauseBeforeFallback,
                            never());
        }
    }

    // ==================================================
    // 6. CHUYEN SANG MODEL DU PHONG
    // ==================================================

    @Test
    void shouldSwitchToFallbackModel() throws Exception {

        var firstError = response(503, "{}");

        var secondError = response(503, "{}");

        var success = response(200, SUCCESS_JSON);

        when(
                http
                        .send(
                                any(HttpRequest.class),
                                any(HttpResponse.BodyHandler.class)))
                .thenReturn(
                        firstError,
                        secondError,
                        success);

        try (MockedStatic<AiGeminiRetryPolicy> policy = mockStatic(
                AiGeminiRetryPolicy.class,
                CALLS_REAL_METHODS)) {

            policy
                    .when(
                            AiGeminiRetryPolicy::pauseBeforeRetry)
                    .thenAnswer(invocation -> null);

            policy
                    .when(
                            AiGeminiRetryPolicy::pauseBeforeFallback)
                    .thenAnswer(invocation -> null);

            var result = client
                    .generate(
                            PRIMARY,
                            PARTS);

            assertEquals(
                    FALLBACK,
                    result.model());

            ArgumentCaptor<HttpRequest> requests = ArgumentCaptor
                    .forClass(
                            HttpRequest.class);

            verify(http, times(3))
                    .send(
                            requests.capture(),
                            any(HttpResponse.BodyHandler.class));

            var calls = requests.getAllValues();

            assertTrue(
                    calls
                            .get(0)
                            .uri()
                            .toString()
                            .contains(
                                    PRIMARY + ":generateContent"));

            assertTrue(
                    calls
                            .get(1)
                            .uri()
                            .toString()
                            .contains(
                                    PRIMARY + ":generateContent"));

            assertTrue(
                    calls
                            .get(2)
                            .uri()
                            .toString()
                            .contains(
                                    FALLBACK + ":generateContent"));

            policy
                    .verify(
                            AiGeminiRetryPolicy::pauseBeforeRetry,
                            times(1));

            policy
                    .verify(
                            AiGeminiRetryPolicy::pauseBeforeFallback,
                            times(1));
        }
    }

    // ==================================================
    // 7. KHONG GOI GEMINI KHI AI BI TAT
    // ==================================================

    @Test
    void shouldNotSendRequestWhenDisabled() {

        when(config.enabled())
                .thenReturn(false);

        assertThrows(
                AiGeminiException.class,
                () -> client.generate(PRIMARY, PARTS));

        verifyNoInteractions(http);
    }

    // ==================================================
    // 8. KHONG GOI GEMINI KHI THIEU API KEY
    // ==================================================

    @Test
    void shouldNotSendRequestWithoutApiKey() {

        when(config.apiKey())
                .thenReturn("");

        assertThrows(
                AiGeminiException.class,
                () -> client.generate(PRIMARY, PARTS));

        verifyNoInteractions(http);
    }

    // ==================================================
    // 9. TU CHOI KET QUA KHONG HOAN CHINH
    // ==================================================

    @Test
    void shouldRejectIncompleteResponse() {

        Map<String, Object> data = Map
                .of(
                        "candidates",
                        List
                                .of(
                                        Map
                                                .of(
                                                        "finishReason",
                                                        "MAX_TOKENS")));

        assertThrows(
                AiGeminiException.class,
                () -> AiGeminiClient
                        .parse(
                                PRIMARY,
                                data));
    }

    // ==================================================
    // 10. TU CHOI PHAN HOI RONG
    // ==================================================

    @Test
    void dedicatedTranscriptionUsesAudioOnlyAndVerbatimConfig() {
        var audio = Map
                .<String, Object>of("inlineData", Map.of("mimeType", "audio/webm", "data", "abc"));
        var parts = List.of(Map.<String, Object>of("text", "Transcribe"), audio);
        for (var model : List.of(PRIMARY, FALLBACK)) {
            var body = AiGeminiClient.requestBody(model, parts);
            assertEquals(List.of(Map.of("parts", List.of(audio))), body.get("contents"));
            assertEquals(
                    Map.of("audioTranscriptionConfig", Map.of("mode", "VERBATIM")),
                    body.get("generationConfig"));
        }
        var general = AiGeminiClient.requestBody("gemini-3.8-flash", parts);
        assertEquals(List.of(Map.of("parts", parts)), general.get("contents"));
        assertFalse(general.containsKey("generationConfig"));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"candidates\":[{\"finishReason\":\"STOP\"}]}",
            "{\"candidates\":[{\"finishReason\":\"STOP\",\"content\":{}}]}",
            "{\"candidates\":[{\"finishReason\":\"STOP\",\"content\":{\"parts\":[{\"text\":\" \"}]}}]}"
    })
    void retriesEmptyTranscriptAndReturnsPrimaryResult(String json) throws Exception {
        var empty = response(200, json);
        var success = response(200, SUCCESS_JSON);
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(empty, success);

        try (MockedStatic<AiGeminiRetryPolicy> policy =
                mockStatic(AiGeminiRetryPolicy.class, CALLS_REAL_METHODS)) {
            policy.when(AiGeminiRetryPolicy::pauseBeforeRetry).thenAnswer(invocation -> null);

            var result = client.generate(PRIMARY, PARTS);
            assertEquals(PRIMARY, result.model());
            assertEquals("Nội dung kiểm thử", result.text());
            verify(http, times(2)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
            policy.verify(AiGeminiRetryPolicy::pauseBeforeFallback, never());
        }
    }

    @Test
    void emptyTranscriptUsesConfiguredFallbackAfterOneRetry() throws Exception {
        var empty = response(200, EMPTY_TRANSCRIPT_JSON);
        var success = response(200, SUCCESS_JSON);
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(empty, empty, success);

        try (MockedStatic<AiGeminiRetryPolicy> policy =
                mockStatic(AiGeminiRetryPolicy.class, CALLS_REAL_METHODS)) {
            policy.when(AiGeminiRetryPolicy::pauseBeforeRetry).thenAnswer(invocation -> null);
            policy.when(AiGeminiRetryPolicy::pauseBeforeFallback).thenAnswer(invocation -> null);

            var result = client.generate(PRIMARY, PARTS);
            assertEquals(FALLBACK, result.model());

            ArgumentCaptor<HttpRequest> requests = ArgumentCaptor.forClass(HttpRequest.class);
            verify(http, times(3)).send(requests.capture(), any(HttpResponse.BodyHandler.class));
            assertTrue(requests.getAllValues().get(0).uri().toString().contains(PRIMARY + ":generateContent"));
            assertTrue(requests.getAllValues().get(1).uri().toString().contains(PRIMARY + ":generateContent"));
            assertTrue(requests.getAllValues().get(2).uri().toString().contains(FALLBACK + ":generateContent"));
        }
    }

    @Test
    void persistentEmptyTranscriptStopsAfterThreeCalls() throws Exception {
        var empty = response(200, EMPTY_TRANSCRIPT_JSON);
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(empty);

        try (MockedStatic<AiGeminiRetryPolicy> policy =
                mockStatic(AiGeminiRetryPolicy.class, CALLS_REAL_METHODS)) {
            policy.when(AiGeminiRetryPolicy::pauseBeforeRetry).thenAnswer(invocation -> null);
            policy.when(AiGeminiRetryPolicy::pauseBeforeFallback).thenAnswer(invocation -> null);

            var error = assertThrows(AiGeminiException.class, () -> client.generate(PRIMARY, PARTS));
            assertEquals("AI_RESPONSE_INVALID", error.code());
            assertEquals(200, error.providerStatus());
            assertEquals(502, error.httpStatus());
            verify(http, times(3)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
        }
    }

    @Test
    void emptyAnalysisResponseDoesNotRetry() throws Exception {
        var empty = response(200, EMPTY_TRANSCRIPT_JSON);
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(empty);

        assertThrows(AiGeminiException.class, () -> client.generate("gemini-3.8-flash", PARTS));
        verify(http, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    void blockedTranscriptDoesNotRetry() throws Exception {
        var blocked = response(200, """
                {"candidates":[{"finishReason":"STOP","safetyRatings":[{"blocked":true}]}]}
                """);
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(blocked);

        var error = assertThrows(AiGeminiException.class, () -> client.generate(PRIMARY, PARTS));
        assertEquals("AI_CONTENT_BLOCKED", error.code());
        verify(http, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    void shouldRejectEmptyResponse() {

        assertThrows(
                AiGeminiException.class,
                () -> AiGeminiClient
                        .parse(
                                PRIMARY,
                                Map.of()));
    }

    // ==================================================
    // 11. BO QUA NOI DUNG THOUGHT
    // ==================================================

    @Test
    void shouldIgnoreThoughtContent() {

        Map<String, Object> data = Map
                .of(
                        "candidates",
                        List
                                .of(
                                        Map
                                                .of(
                                                        "finishReason",
                                                        "STOP",
                                                        "content",
                                                        Map
                                                                .of(
                                                                        "parts",
                                                                        List
                                                                                .of(
                                                                                        Map
                                                                                                .of(
                                                                                                        "thought",
                                                                                                        true,
                                                                                                        "text",
                                                                                                        "Internal reasoning"),
                                                                                        Map
                                                                                                .of(
                                                                                                        "text",
                                                                                                        "Nội dung chính thức"))))));

        var result = AiGeminiClient
                .parse(
                        PRIMARY,
                        data);

        assertEquals(
                "Nội dung chính thức",
                result.text());
    }

    // ==================================================
    // 12. DOC NOI DUNG AUDIO TRANSCRIPTION
    // ==================================================

    @Test
    void shouldParseAudioTranscription() {

        Map<String, Object> data = Map
                .of(
                        "candidates",
                        List
                                .of(
                                        Map
                                                .of(
                                                        "finishReason",
                                                        "STOP",
                                                        "content",
                                                        Map
                                                                .of(
                                                                        "parts",
                                                                        List
                                                                                .of(
                                                                                        Map
                                                                                                .of(
                                                                                                        "audioTranscription",
                                                                                                        Map
                                                                                                                .of(
                                                                                                                        "text",
                                                                                                                        "Phiên âm tiếng Việt")))))));

        var result = AiGeminiClient
                .parse(
                        PRIMARY,
                        data);

        assertEquals(
                "Phiên âm tiếng Việt",
                result.text());
    }

    @Test
    void minutesFastModeSwitchesOnceWithinSharedBudget() throws Exception {
        var unavailable = response(503, "{}");
        var success = response(200, SUCCESS_JSON);
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(unavailable, success);
        var result = client.generateMinutes(PRIMARY, PARTS, false);
        assertEquals(FALLBACK, result.model());
        assertTrue(result.canhBao().contains("Gemini HTTP 503"));
        ArgumentCaptor<HttpRequest> requests = ArgumentCaptor.forClass(HttpRequest.class);
        verify(http, times(2)).send(requests.capture(), any(HttpResponse.BodyHandler.class));
        var calls = requests.getAllValues();
        assertTrue(calls.get(0).uri().toString().contains(PRIMARY + ":generateContent"));
        assertTrue(calls.get(1).uri().toString().contains(FALLBACK + ":generateContent"));
        assertEquals(java.time.Duration.ofSeconds(45), calls.get(0).timeout().orElseThrow());
        assertTrue(
                calls
                        .get(1)
                        .timeout()
                        .orElseThrow()
                        .compareTo(java.time.Duration.ofSeconds(45)) < 0);
    }

    @ParameterizedTest
    @ValueSource(ints = { 400, 401, 403, 404, 429 })
    void minutesDoesNotRetryPermanentProviderErrors(int status) throws Exception {
        var error = response(status, "{}");
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(error);
        assertEquals(
                status,
                assertThrows(
                        AiGeminiException.class,
                        () -> client.generateMinutes(PRIMARY, PARTS, false)).providerStatus());
        verify(http, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    void minutesStopsAfterFallbackFailure() throws Exception {
        var unavailable = response(503, "{}");
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(unavailable);
        assertThrows(AiGeminiException.class, () -> client.generateMinutes(PRIMARY, PARTS, false));
        verify(http, times(2)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    void minutesWithoutFallbackKeepsOriginalError() throws Exception {
        when(config.fallbackModelFor(PRIMARY)).thenReturn(null);
        var unavailable = response(503, "{}");
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(unavailable);
        assertEquals(
                503,
                assertThrows(
                        AiGeminiException.class,
                        () -> client.generateMinutes(PRIMARY, PARTS, false)).providerStatus());
        verify(http, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    void minutesDeepModeUsesIndependentTimeout() throws Exception {
        var success = response(200, SUCCESS_JSON);
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(success);
        assertEquals(PRIMARY, client.generateMinutes(PRIMARY, PARTS, true).model());
        ArgumentCaptor<HttpRequest> requests = ArgumentCaptor.forClass(HttpRequest.class);
        verify(http, times(1)).send(requests.capture(), any(HttpResponse.BodyHandler.class));
        assertEquals(
                java.time.Duration.ofSeconds(120),
                requests.getValue().timeout().orElseThrow());
    }

    @Test
    void minutesTemporarilyStopsAfterRepeatedProviderFailures() throws Exception {
        var unavailable = response(503, "{}");
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(unavailable);
        for (int i = 0; i < 3; i++)
            assertThrows(
                    AiGeminiException.class,
                    () -> client.generateMinutes(PRIMARY, PARTS, false));
        var blocked = assertThrows(
                AiGeminiException.class,
                () -> client.generateMinutes(PRIMARY, PARTS, false));
        assertEquals("AI_CIRCUIT_OPEN", blocked.code());
        verify(http, times(6)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    void quotaErrorIsExplicitAndStopsRepeatedRequests() throws Exception {
        var quota = response(429, "{}");
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(quota);
        var first = assertThrows(
                AiGeminiException.class,
                () -> client.generateMinutes(PRIMARY, PARTS, false));
        assertEquals("AI_RATE_LIMIT", first.code());
        assertEquals(429, first.safeBody().get("providerStatus"));
        var blocked = assertThrows(
                AiGeminiException.class,
                () -> client.generateMinutes(PRIMARY, PARTS, false));
        assertEquals("AI_RATE_LIMIT_COOLDOWN", blocked.code());
        assertEquals(429, blocked.httpStatus());
        verify(http, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    void timeoutHasDistinctCodeAndIsNotRetried() throws Exception {
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenThrow(new java.net.http.HttpTimeoutException("test"));
        var failure = assertThrows(
                AiGeminiException.class,
                () -> client.generateMinutes(PRIMARY, PARTS, false));
        assertEquals("AI_TIMEOUT", failure.code());
        assertEquals(504, failure.httpStatus());
        verify(http, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

    @Test
    void invalidApiKeyReasonIsNotConfusedWithInvalidPrompt() throws Exception {
        var invalid = response(400, """
            {"error":{"status":"INVALID_ARGUMENT","details":[{"reason":"API_KEY_INVALID"}]}}
            """);
        when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(invalid);
        var error = assertThrows(
                AiGeminiException.class,
                () -> client.generateMinutes(PRIMARY, PARTS, false));
        assertEquals("AI_AUTHENTICATION", error.code());
        assertEquals(400, error.safeBody().get("providerStatus"));
        verify(http, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
    }

}
