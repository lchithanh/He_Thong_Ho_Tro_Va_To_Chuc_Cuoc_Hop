
package com.example.demo.ai.client;

import com.example.demo.ai.exception.AiGeminiException;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.*;

class AiGeminiRetryPolicyTest {

    @ParameterizedTest
    @ValueSource(ints = { 500, 502, 503, 504 })
    void shouldRetryTemporaryErrors(int status) {
        assertTrue(
                AiGeminiRetryPolicy.isRetryable(status));
    }

    @ParameterizedTest
    @ValueSource(ints = {
            0, 200, 400, 401, 403, 404,
            408, 409, 413, 429, 501
    })
    void shouldNotRetryOtherErrors(int status) {
        assertFalse(
                AiGeminiRetryPolicy.isRetryable(status));
    }

    @Test
    void onlyTranscriptionRetriesEmptySuccessfulResponse() {
        AiGeminiException empty = new AiGeminiException("Không có nội dung", 200, "AI_RESPONSE_INVALID");

        assertTrue(AiGeminiRetryPolicy.isRetryable(empty, true));
        assertFalse(AiGeminiRetryPolicy.isRetryable(empty, false));
    }

    @Test
    void transcriptionDoesNotRetryBlockedOrInvalidRequests() {
        var blocked = new AiGeminiException("Bị chặn", 0, "AI_CONTENT_BLOCKED");
        var invalid = new AiGeminiException("Không hoàn chỉnh", 0, "AI_RESPONSE_INVALID");
        var rateLimit = new AiGeminiException("Vượt hạn mức", 429);

        assertFalse(AiGeminiRetryPolicy.isRetryable(blocked, true));
        assertFalse(AiGeminiRetryPolicy.isRetryable(invalid, true));
        assertFalse(AiGeminiRetryPolicy.isRetryable(rateLimit, true));
    }

    @Test
    void shouldAcceptValidFallbackModel() {

        assertTrue(
                AiGeminiRetryPolicy
                        .canFallback(
                                "gemini-transcribe-1",
                                "gemini-3.5-transcribe"));
    }

    @Test
    void shouldRejectSameModel() {

        assertFalse(
                AiGeminiRetryPolicy
                        .canFallback(
                                "gemini-transcribe-1",
                                "gemini-transcribe-1"));
    }

    @Test
    void shouldRejectNullFallback() {

        assertFalse(
                AiGeminiRetryPolicy
                        .canFallback(
                                "gemini-transcribe-1",
                                null));
    }

    @Test
    void shouldRejectBlankFallback() {

        assertFalse(
                AiGeminiRetryPolicy
                        .canFallback(
                                "gemini-transcribe-1",
                                " "));
    }

    @Test
    void shouldRejectInvalidFallbackName() {

        assertFalse(
                AiGeminiRetryPolicy
                        .canFallback(
                                "gemini-transcribe-1",
                                "../invalid-model"));
    }
}
