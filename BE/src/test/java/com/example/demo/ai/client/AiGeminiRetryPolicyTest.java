
package com.example.demo.ai.client;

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
