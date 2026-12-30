
package com.example.demo.ai.client;

import com.example.demo.ai.exception.AiGeminiException;

import java.util.concurrent.ThreadLocalRandom;

public final class AiGeminiRetryPolicy {

    private AiGeminiRetryPolicy() {
    }

    // ==================================================
    // 1. KIEM TRA LOI DUOC PHEP RETRY
    // ==================================================

    public static boolean isRetryable(int status) {

        return switch (status) {

        case 500, 502, 503, 504 -> true;

        default -> false;
        };
    }

    /**
     * Khi phiên âm, HTTP 200 nhưng STOP không có nội dung cũng được thử lại.
     * Không áp dụng cho soạn thảo, lỗi bị chặn hoặc lỗi cấu hình.
     */
    public static boolean isRetryable(AiGeminiException error, boolean phienAm) {
        if (isRetryable(error.providerStatus())) {
            return true;
        }

        return phienAm
                && error.providerStatus() == 200
                && "AI_RESPONSE_INVALID".equals(error.code());
    }

    // ==================================================
    // 2. KIEM TRA MODEL DU PHONG
    // ==================================================

    public static boolean canFallback(
            String primaryModel,
            String fallbackModel) {

        return fallbackModel != null
                && !fallbackModel.isBlank()
                && !fallbackModel.equals(primaryModel)
                && fallbackModel.matches("[a-zA-Z0-9._-]+");
    }

    // ==================================================
    // 3. THOI GIAN CHO
    // ==================================================

    public static void pauseBeforeRetry() {

        pause(1500, 2500);
    }

    public static void pauseBeforeFallback() {

        pause(2500, 4000);
    }

    private static void pause(long min, long max) {

        try {

            long delay = ThreadLocalRandom
                    .current()
                    .nextLong(min, max + 1);

            Thread.sleep(delay);

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw new AiGeminiException(
                    "Yêu cầu xử lý AI đã bị gián đoạn.",
                    0);
        }
    }
}
