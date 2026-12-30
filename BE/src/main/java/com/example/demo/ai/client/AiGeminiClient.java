
package com.example.demo.ai.client;

import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.ai.exception.AiGeminiException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Component
public class AiGeminiClient {

    private static final Logger log = LoggerFactory.getLogger(AiGeminiClient.class);

    private static final String BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(15);

    private static final Duration REQUEST_TIMEOUT = Duration.ofMinutes(5);

    private final AiGeminiConfig config;
    private final HttpClient client;
    private final ObjectMapper objectMapper;

    // ==================================================
    // 1. KHOI TAO CLIENT
    // ==================================================

    /**
     * Constructor su dung khi Spring Boot khoi dong.
     */
    @Autowired
    public AiGeminiClient(AiGeminiConfig config) {

        this(
                config,
                HttpClient
                        .newBuilder()
                        .version(HttpClient.Version.HTTP_1_1)
                        .connectTimeout(CONNECT_TIMEOUT)
                        .followRedirects(HttpClient.Redirect.NEVER)
                        .build());
    }

    /**
     * Constructor ho tro Unit Test.
     * Cho phep truyen HttpClient gia lap,
     * khong can goi Gemini API thuc te.
     */
    AiGeminiClient(
            AiGeminiConfig config,
            HttpClient client) {

        this.config = config;
        this.client = client;
        this.objectMapper = new ObjectMapper();

        log
                .info(
                        "Gemini initialized: enabled={}, "
                                + "keyConfigured={}, "
                                + "transcriptionModel={}, "
                                + "analysisModel={}",
                        config.enabled(),
                        config.apiKey() != null
                                && !config.apiKey().isBlank(),
                        config.transcriptionModel(),
                        config.analysisModel());
    }

    // ==================================================
    // 2. XU LY RETRY VA FALLBACK
    // ==================================================

    public AiGeminiResult generate(
            String model,
            List<Map<String, Object>> parts) {

        validateRequest(model, parts);
        boolean phienAm = model.equals(config.transcriptionModel());

        // ----------------------------------------------
        // LAN 1: MODEL CHINH
        // ----------------------------------------------

        try {

            return generateOnce(model, parts);

        } catch (AiGeminiException firstError) {

            if (!AiGeminiRetryPolicy.isRetryable(firstError, phienAm)) {

                throw firstError;
            }

            log
                    .warn(
                            "Gemini temporary failure: "
                                    + "model={}, HTTP={}, code={}, retry=1",
                            model,
                            firstError.providerStatus(),
                            firstError.code());

            AiGeminiRetryPolicy.pauseBeforeRetry();
        }

        // ----------------------------------------------
        // LAN 2: RETRY MODEL CHINH
        // ----------------------------------------------

        try {

            return generateOnce(model, parts);

        } catch (AiGeminiException retryError) {

            if (!AiGeminiRetryPolicy.isRetryable(retryError, phienAm)) {

                throw retryError;
            }

            String fallbackModel = config.fallbackModelFor(model);

            if (!AiGeminiRetryPolicy
                    .canFallback(
                            model,
                            fallbackModel)) {

                log
                        .warn(
                                "Gemini fallback unavailable: model={}",
                                model);

                throw retryError;
            }

            log
                    .warn(
                            "Gemini switching model: "
                                    + "primary={}, fallback={}, HTTP={}, code={}",
                            model,
                            fallbackModel,
                            retryError.providerStatus(),
                            retryError.code());

            AiGeminiRetryPolicy.pauseBeforeFallback();

            // ------------------------------------------
            // LAN 3: MODEL DU PHONG
            // ------------------------------------------

            return generateOnce(fallbackModel, parts);
        }
    }

    /**
     * Minutes drafting has a shared latency budget. On an explicit transient
     * provider HTTP error, switch once to the configured fallback model without
     * repeating the primary model or waiting between attempts.
     */
    private int minutesFailures;
    private long minutesBlockedUntil;
    private boolean minutesProbe;
    private long minutesQuotaUntil;

    private synchronized void beforeMinutes() {
        long now = System.nanoTime();
        if (minutesQuotaUntil != 0 && now - minutesQuotaUntil < 0)
            throw new AiGeminiException(
                    "Gemini đã báo vượt hạn mức (HTTP 429). Tạm ngừng yêu cầu mới trong 30 giây; hạn mức có thể cần thời gian lâu hơn để phục hồi.",
                    0,
                    "AI_RATE_LIMIT_COOLDOWN");
        if (minutesBlockedUntil != 0) {
            if (now - minutesBlockedUntil < 0 || minutesProbe)
                throw new AiGeminiException(
                        "Gemini vừa lỗi nhiều lần. Hãy chờ tối đa 30 giây hoặc dùng bản dự thảo hệ thống.",
                        0,
                        "AI_CIRCUIT_OPEN");
            minutesProbe = true;
        }
    }

    private synchronized void finishMinutes(AiGeminiException error) {
        if (error != null && "AI_RATE_LIMIT".equals(error.code()))
            minutesQuotaUntil = System.nanoTime() + Duration.ofSeconds(30).toNanos();
        if (error == null) {
            minutesFailures = 0;
            minutesBlockedUntil = 0;
        } else if (error.transientProviderFailure()
                || "AI_CONNECTION".equals(error.code())
                || "AI_TIMEOUT".equals(error.code())) {
            if (++minutesFailures >= 3 || minutesProbe)
                minutesBlockedUntil = System.nanoTime() + Duration.ofSeconds(30).toNanos();
        } else if (minutesProbe) {
            minutesFailures = 0;
            minutesBlockedUntil = 0;
        }
        minutesProbe = false;
    }

    public AiGeminiResult generateMinutes(
            String model,
            List<Map<String, Object>> parts,
            boolean deep) {
        validateRequest(model, parts);
        beforeMinutes();
        AiGeminiException failure = null;
        try {
            return generateMinutesWithinBudget(model, parts, deep);
        } catch (AiGeminiException e) {
            failure = e;
            throw e;
        } finally {
            finishMinutes(failure);
        }
    }

    private AiGeminiResult generateMinutesWithinBudget(
            String model,
            List<Map<String, Object>> parts,
            boolean deep) {
        Duration budget = Duration.ofSeconds(deep ? 120 : 45);
        long start = System.nanoTime();
        try {
            return generateOnce(model, parts, budget);
        } catch (AiGeminiException error) {
            if (!error.transientProviderFailure())
                throw error;
            String fallbackModel = config.fallbackModelFor(model);
            Duration remaining = budget.minusNanos(System.nanoTime() - start);
            if (!AiGeminiRetryPolicy.canFallback(model, fallbackModel)
                    || remaining.compareTo(Duration.ofSeconds(1)) < 0)
                throw error;
            log
                    .warn(
                            "Gemini minutes switching model: primary={}, fallback={}, HTTP={}, remainingMs={}",
                            model,
                            fallbackModel,
                            error.providerStatus(),
                            remaining.toMillis());
            try {
                var result = generateOnce(fallbackModel, parts, remaining);
                return new AiGeminiResult(
                        result.model(),
                        result.text(),
                        result.promptTokens(),
                        result.outputTokens(),
                        result.totalTokens(),
                        "Model chính " + model + " gặp lỗi: " + error.diagnostic()
                                + ". Đã dùng model dự phòng " + result.model() + ".");
            } catch (AiGeminiException fallbackError) {
                throw new AiGeminiException(
                        "Model chính " + model + ": " + error.diagnostic()
                                + ". Model dự phòng " + fallbackModel + ": "
                                + fallbackError.getMessage(),
                        fallbackError.providerStatus(),
                        fallbackError.code());
            }
        }
    }

    // ==================================================
    // 3. GUI MOT YEU CAU DEN GEMINI
    // ==================================================

    private AiGeminiResult generateOnce(
            String model,
            List<Map<String, Object>> parts) {
        return generateOnce(model, parts, REQUEST_TIMEOUT);
    }

    private AiGeminiResult generateOnce(
            String model,
            List<Map<String, Object>> parts,
            Duration timeout) {
        validateRequest(model, parts);

        long startTime = System.currentTimeMillis();

        String apiKey = config.apiKey().strip();

        String endpoint = BASE_URL
                + "/models/"
                + model
                + ":generateContent";

        Map<String, Object> requestBody = requestBody(model, parts);

        try {

            String jsonBody = objectMapper
                    .writeValueAsString(
                            requestBody);

            HttpRequest request = HttpRequest
                    .newBuilder()
                    .uri(URI.create(endpoint))
                    .header(
                            "x-goog-api-key",
                            apiKey)
                    .header(
                            "Content-Type",
                            "application/json")
                    .header(
                            "Accept",
                            "application/json")
                    .timeout(timeout)
                    .POST(
                            HttpRequest.BodyPublishers
                                    .ofString(
                                            jsonBody,
                                            StandardCharsets.UTF_8))
                    .build();

            log
                    .info(
                            "Gemini request started: "
                                    + "model={}, parts={}",
                            model,
                            parts.size());

            HttpResponse<String> response = client
                    .send(
                            request,
                            HttpResponse.BodyHandlers
                                    .ofString(
                                            StandardCharsets.UTF_8));

            int status = response.statusCode();

            long duration = System.currentTimeMillis() - startTime;

            log
                    .info(
                            "Gemini response received: "
                                    + "model={}, HTTP={}, "
                                    + "protocol={}, durationMs={}",
                            model,
                            status,
                            response.version(),
                            duration);

            // ------------------------------------------
            // XU LY HTTP ERROR
            // ------------------------------------------

            if (status < 200 || status >= 300) {

                String reason = logProviderError(model, status, response.body());
                if ("API_KEY_INVALID".equals(reason) || "API_KEY_EXPIRED".equals(reason))
                    throw new AiGeminiException(
                            "Gemini từ chối API Key (" + reason + "). Kiểm tra lại khóa API.",
                            status,
                            "AI_AUTHENTICATION");
                String message = describeStatus(status);
                if (!"UNKNOWN".equals(reason))
                    message += " (" + reason + ")";
                throw new AiGeminiException(message, status);
            }

            // ------------------------------------------
            // DOC KET QUA JSON
            // ------------------------------------------

            Map<?, ?> responseBody = objectMapper
                    .readValue(
                            response.body(),
                            Map.class);

            AiGeminiResult result = parse(model, responseBody);

            log
                    .info(
                            "Gemini request completed: "
                                    + "model={}, durationMs={}, "
                                    + "totalTokens={}",
                            result.model(),
                            duration,
                            result.totalTokens());

            return result;

        } catch (AiGeminiException e) {

            throw e;

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            log
                    .warn(
                            "Gemini request interrupted: model={}",
                            model);

            throw new AiGeminiException(
                    "Yêu cầu xử lý AI đã bị gián đoạn.",
                    0,
                    "AI_INTERRUPTED");

        } catch (java.net.http.HttpTimeoutException e) {
            log
                    .warn(
                            "Gemini request timed out: model={}, durationMs={}",
                            model,
                            System.currentTimeMillis() - startTime);
            throw new AiGeminiException(
                    "AI đã hết thời gian chờ. Hãy thử lại sau.",
                    0,
                    "AI_TIMEOUT");

        } catch (IOException e) {

            log
                    .warn(
                            "Gemini connection failed: "
                                    + "model={}, exception={}, durationMs={}",
                            model,
                            e.getClass().getSimpleName(),
                            System.currentTimeMillis() - startTime);

            throw new AiGeminiException(
                    "Không thể kết nối dịch vụ AI. Kiểm tra kết nối mạng phía máy chủ.",
                    0,
                    "AI_CONNECTION");

        } catch (RuntimeException e) {

            log
                    .warn(
                            "Gemini processing failed: "
                                    + "model={}, exception={}",
                            model,
                            e.getClass().getSimpleName());

            throw new AiGeminiException(
                    "Không thể xử lý dữ liệu Gemini.",
                    0);
        }
    }

    // Dedicated transcription models consume audio only, not a generic text instruction.
    // Keep the existing request shape for normal multimodal analysis/minutes calls.
    static Map<String, Object> requestBody(String model, List<Map<String, Object>> parts) {
        boolean transcription = model.equals("gemini-transcribe-1")
                || model.equals("gemini-3.5-transcribe");
        var audioParts = parts
                .stream()
                .filter(
                        part -> part.get("inlineData") instanceof Map<?, ?> data
                                && data.get("mimeType") instanceof String mime
                                && mime.startsWith("audio/"))
                .toList();
        if (transcription && !audioParts.isEmpty()) {
            return Map
                    .of(
                            "contents",
                            List.of(Map.of("parts", audioParts)),
                            "generationConfig",
                            Map.of("audioTranscriptionConfig", Map.of("mode", "VERBATIM")));
        }
        return Map.of("contents", List.of(Map.of("parts", parts)));
    }

    // ==================================================
    // 4. KIEM TRA CAU HINH VA DU LIEU
    // ==================================================

    private void validateRequest(
            String model,
            List<Map<String, Object>> parts) {

        if (!config.enabled()) {

            throw new AiGeminiException(
                    "Chức năng AI chưa được bật.",
                    0,
                    "AI_DISABLED");
        }

        if (config.apiKey() == null
                || config.apiKey().isBlank()) {

            throw new AiGeminiException(
                    "Chưa cấu hình Gemini API Key.",
                    0,
                    "AI_KEY_MISSING");
        }

        if (model == null
                || !model.matches("[a-zA-Z0-9._-]+")) {

            throw new AiGeminiException(
                    "Tên model Gemini không hợp lệ.",
                    0,
                    "AI_MODEL_INVALID");
        }

        if (parts == null || parts.isEmpty()) {

            throw new AiGeminiException(
                    "Không có dữ liệu gửi đến AI.",
                    0,
                    "AI_INPUT_EMPTY");
        }
    }

    // ==================================================
    // 5. GHI NHAN LOI TU GOOGLE
    // ==================================================

    private String logProviderError(
            String model,
            int httpStatus,
            String body) {

        String providerStatus = "UNKNOWN";
        String reason = "UNKNOWN";

        try {

            Map<?, ?> root = objectMapper
                    .readValue(
                            body,
                            Map.class);

            if (root.get("error") instanceof Map<?, ?> error) {

                providerStatus = safeCode(error.get("status"));

                if (error.get("details") instanceof List<?> details) {

                    for (Object item : details) {

                        if (item instanceof Map<?, ?> detail
                                && detail.get("reason") != null) {

                            reason = safeCode(
                                    detail.get("reason"));

                            break;
                        }
                    }
                }
            }

        } catch (Exception ignored) {

            // Khong ghi raw response de tranh lo du lieu.
        }

        log
                .warn(
                        "Gemini provider error: "
                                + "model={}, HTTP={}, status={}, reason={}",
                        model,
                        httpStatus,
                        providerStatus,
                        reason);
        return reason;
    }

    private static String safeCode(Object value) {

        if (value instanceof String text
                && text.matches("[A-Z0-9_]{1,100}")) {

            return text;
        }

        return "UNKNOWN";
    }

    // ==================================================
    // 6. CHUYEN DOI MA LOI
    // ==================================================

    private String describeStatus(int status) {

        return switch (status) {

        case 400 ->
            "Gemini từ chối dữ liệu "
                    + "hoặc cấu trúc yêu cầu.";

        case 401 ->
            "Gemini không xác thực được yêu cầu.";

        case 403 ->
            "Không có quyền truy cập Gemini API.";

        case 404 ->
            "Không tìm thấy model hoặc endpoint Gemini.";

        case 408 ->
            "Yêu cầu Gemini đã hết thời gian chờ.";

        case 413 ->
            "Dữ liệu gửi đến Gemini quá lớn.";

        case 429 ->
            "Đã vượt hạn mức sử dụng Gemini API. "
                    + "Vui lòng thử lại sau.";

        case 500, 502, 503, 504 ->
            "Dịch vụ Gemini đang gặp lỗi tạm thời.";

        default ->
            "Dịch vụ AI từ chối yêu cầu.";
        };
    }

    // ==================================================
    // 7. PHAN TICH KET QUA GEMINI
    // ==================================================

    static AiGeminiResult parse(
            String model,
            Map<?, ?> response) {

        if (response == null) {

            throw new AiGeminiException(
                    "AI không trả về dữ liệu.",
                    0);
        }

        if (!(response.get("candidates") instanceof List<?> candidates)
                || candidates.isEmpty()) {

            throw new AiGeminiException(
                    "AI không trả về kết quả.",
                    0);
        }

        if (!(candidates.getFirst() instanceof Map<?, ?> candidate)) {

            throw new AiGeminiException(
                    "Cấu trúc kết quả AI không hợp lệ.",
                    0);
        }

        String finishReason = safeCode(candidate.get("finishReason"));
        boolean hasContent = candidate.get("content") instanceof Map<?, ?>;
        boolean hasSafetyRatings = candidate.get("safetyRatings") instanceof List<?>;
        log
                .debug(
                        "Gemini candidate: model={}, finishReason={}, hasContent={}, hasSafetyRatings={}",
                        model,
                        finishReason,
                        hasContent,
                        hasSafetyRatings);
        boolean blocked = response.get("promptFeedback") instanceof Map<?, ?> feedback
                && feedback.get("blockReason") != null
                && !"BLOCK_REASON_UNSPECIFIED".equals(feedback.get("blockReason"));
        if (candidate.get("safetyRatings") instanceof List<?> ratings) {
            for (Object rating : ratings) {
                if (rating instanceof Map<?, ?> r && Boolean.TRUE.equals(r.get("blocked")))
                    blocked = true;
            }
        }
        if (blocked) {
            throw new AiGeminiException(
                    "Gemini đã chặn nội dung. Vui lòng rà soát bản ghi.",
                    0,
                    "AI_CONTENT_BLOCKED");
        }
        if (!"STOP".equals(candidate.get("finishReason"))) {
            log.warn("Gemini incomplete response: model={}, finishReason={}", model, finishReason);

            throw new AiGeminiException(
                    "AI không trả về kết quả hoàn chỉnh.",
                    0);
        }

        if (!(candidate.get("content") instanceof Map<?, ?> content)) {
            log.warn("Gemini STOP without content: model={}", model);

            throw new AiGeminiException(
                    "AI không trả về nội dung hợp lệ. Vui lòng thử lại hoặc kiểm tra bản ghi âm.",
                    200,
                    "AI_RESPONSE_INVALID");
        }

        if (!(content.get("parts") instanceof List<?> parts)) {
            log
                    .warn(
                            "Gemini response without parts: model={}, finishReason={}",
                            model,
                            finishReason);

            throw new AiGeminiException(
                    "Không tìm thấy nội dung phản hồi AI. Vui lòng thử lại hoặc kiểm tra bản ghi âm.",
                    200,
                    "AI_RESPONSE_INVALID");
        }

        StringBuilder text = new StringBuilder();

        for (Object part : parts) {

            if (!(part instanceof Map<?, ?> partData)) {
                continue;
            }

            // Bo qua noi dung suy luan cua model.
            if (Boolean.TRUE.equals(partData.get("thought"))) {
                continue;
            }

            String value = null;

            // Uu tien truong text thong thuong.
            if (partData.get("text") instanceof String directText
                    && !directText.isBlank()) {

                value = directText;

            } else if (partData.get("audioTranscription") instanceof Map<?, ?> transcription
                    && transcription.get("text") instanceof String audioText
                    && !audioText.isBlank()) {

                value = audioText;
            }

            // Khong doc trung text va audioTranscription.
            if (value != null) {
                text.append(value);
            }
        }

        String resultText = text.toString().strip();

        if (resultText.isBlank()) {
            log
                    .warn(
                            "Gemini response has no transcript text: model={}, finishReason={}, parts={}",
                            model,
                            finishReason,
                            parts.size());

            throw new AiGeminiException(
                    "AI trả về nội dung rỗng. Vui lòng thử lại hoặc kiểm tra bản ghi âm.",
                    200,
                    "AI_RESPONSE_INVALID");
        }

        // ----------------------------------------------
        // DOC THONG TIN TOKEN
        // ----------------------------------------------

        Map<?, ?> usage = response.get("usageMetadata") instanceof Map<?, ?> metadata
                ? metadata
                : Map.of();

        return new AiGeminiResult(
                model,
                resultText,
                number(usage.get("promptTokenCount")),
                number(usage.get("candidatesTokenCount")),
                number(usage.get("totalTokenCount")));
    }

    // ==================================================
    // 8. CHUYEN DOI TOKEN
    // ==================================================

    private static Integer number(Object value) {

        return value instanceof Number number
                ? number.intValue()
                : null;
    }
}
