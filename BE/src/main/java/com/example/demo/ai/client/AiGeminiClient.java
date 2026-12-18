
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

    private static final Logger log =
            LoggerFactory.getLogger(AiGeminiClient.class);

    private static final String BASE_URL =
            "https://generativelanguage.googleapis.com/v1beta";

    private static final Duration CONNECT_TIMEOUT =
            Duration.ofSeconds(15);

    private static final Duration REQUEST_TIMEOUT =
            Duration.ofMinutes(5);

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
                HttpClient.newBuilder()
                        .version(HttpClient.Version.HTTP_1_1)
                        .connectTimeout(CONNECT_TIMEOUT)
                        .followRedirects(HttpClient.Redirect.NEVER)
                        .build()
        );
    }

    /**
     * Constructor ho tro Unit Test.
     * Cho phep truyen HttpClient gia lap,
     * khong can goi Gemini API thuc te.
     */
    AiGeminiClient(
            AiGeminiConfig config,
            HttpClient client
    ) {

        this.config = config;
        this.client = client;
        this.objectMapper = new ObjectMapper();

        log.info(
                "Gemini initialized: enabled={}, "
                        + "keyConfigured={}, "
                        + "transcriptionModel={}, "
                        + "analysisModel={}",
                config.enabled(),
                config.apiKey() != null
                        && !config.apiKey().isBlank(),
                config.transcriptionModel(),
                config.analysisModel()
        );
    }

    // ==================================================
    // 2. XU LY RETRY VA FALLBACK
    // ==================================================

    public AiGeminiResult generate(
            String model,
            List<Map<String, Object>> parts
    ) {

        validateRequest(model, parts);

        // ----------------------------------------------
        // LAN 1: MODEL CHINH
        // ----------------------------------------------

        try {

            return generateOnce(model, parts);

        } catch (AiGeminiException firstError) {

            if (!AiGeminiRetryPolicy.isRetryable(
                    firstError.providerStatus())) {

                throw firstError;
            }

            log.warn(
                    "Gemini temporary failure: "
                            + "model={}, HTTP={}, retry=1",
                    model,
                    firstError.providerStatus()
            );

            AiGeminiRetryPolicy.pauseBeforeRetry();
        }

        // ----------------------------------------------
        // LAN 2: RETRY MODEL CHINH
        // ----------------------------------------------

        try {

            return generateOnce(model, parts);

        } catch (AiGeminiException retryError) {

            if (!AiGeminiRetryPolicy.isRetryable(
                    retryError.providerStatus())) {

                throw retryError;
            }

            String fallbackModel =
                    config.fallbackModelFor(model);

            if (!AiGeminiRetryPolicy.canFallback(
                    model,
                    fallbackModel)) {

                log.warn(
                        "Gemini fallback unavailable: model={}",
                        model
                );

                throw retryError;
            }

            log.warn(
                    "Gemini switching model: "
                            + "primary={}, fallback={}, HTTP={}",
                    model,
                    fallbackModel,
                    retryError.providerStatus()
            );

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
    public AiGeminiResult generateMinutes(String model, List<Map<String, Object>> parts,
            boolean deep) {
        validateRequest(model, parts);
        Duration budget = Duration.ofSeconds(deep ? 120 : 45);
        long start = System.nanoTime();
        try {
            return generateOnce(model, parts, budget);
        } catch (AiGeminiException error) {
            if (!AiGeminiRetryPolicy.isRetryable(error.providerStatus())) {
                throw error;
            }
            String fallbackModel = config.fallbackModelFor(model);
            Duration remaining = budget.minusNanos(System.nanoTime() - start);
            if (!AiGeminiRetryPolicy.canFallback(model, fallbackModel)
                    || remaining.compareTo(Duration.ofSeconds(1)) < 0) {
                throw error;
            }
            log.warn("Gemini minutes switching model: primary={}, fallback={}, HTTP={}, remainingMs={}",
                    model, fallbackModel, error.providerStatus(), remaining.toMillis());
            return generateOnce(fallbackModel, parts, remaining);
        }
    }

    // ==================================================
    // 3. GUI MOT YEU CAU DEN GEMINI
    // ==================================================

    private AiGeminiResult generateOnce(
            String model,
            List<Map<String, Object>> parts
    ) {
        return generateOnce(model, parts, REQUEST_TIMEOUT);
    }

    private AiGeminiResult generateOnce(String model, List<Map<String, Object>> parts,
            Duration timeout) {
        validateRequest(model, parts);

        long startTime = System.currentTimeMillis();

        String apiKey = config.apiKey().strip();

        String endpoint = BASE_URL
                + "/models/"
                + model
                + ":generateContent";

        Map<String, Object> requestBody = Map.of(
                "contents",
                List.of(
                        Map.of("parts", parts)
                )
        );

        try {

            String jsonBody =
                    objectMapper.writeValueAsString(
                            requestBody
                    );

            HttpRequest request =
                    HttpRequest.newBuilder()
                            .uri(URI.create(endpoint))
                            .header(
                                    "x-goog-api-key",
                                    apiKey
                            )
                            .header(
                                    "Content-Type",
                                    "application/json"
                            )
                            .header(
                                    "Accept",
                                    "application/json"
                            )
                            .timeout(timeout)
                            .POST(
                                    HttpRequest.BodyPublishers
                                            .ofString(
                                                    jsonBody,
                                                    StandardCharsets.UTF_8
                                            )
                            )
                            .build();

            log.info(
                    "Gemini request started: "
                            + "model={}, parts={}",
                    model,
                    parts.size()
            );

            HttpResponse<String> response =
                    client.send(
                            request,
                            HttpResponse.BodyHandlers
                                    .ofString(
                                            StandardCharsets.UTF_8
                                    )
                    );

            int status = response.statusCode();

            long duration =
                    System.currentTimeMillis() - startTime;

            log.info(
                    "Gemini response received: "
                            + "model={}, HTTP={}, "
                            + "protocol={}, durationMs={}",
                    model,
                    status,
                    response.version(),
                    duration
            );

            // ------------------------------------------
            // XU LY HTTP ERROR
            // ------------------------------------------

            if (status < 200 || status >= 300) {

                logProviderError(
                        model,
                        status,
                        response.body()
                );

                throw new AiGeminiException(
                        describeStatus(status),
                        status
                );
            }

            // ------------------------------------------
            // DOC KET QUA JSON
            // ------------------------------------------

            Map<?, ?> responseBody =
                    objectMapper.readValue(
                            response.body(),
                            Map.class
                    );

            AiGeminiResult result =
                    parse(model, responseBody);

            log.info(
                    "Gemini request completed: "
                            + "model={}, durationMs={}, "
                            + "totalTokens={}",
                    result.model(),
                    duration,
                    result.totalTokens()
            );

            return result;

        } catch (AiGeminiException e) {

            throw e;

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            log.warn(
                    "Gemini request interrupted: model={}",
                    model
            );

            throw new AiGeminiException(
                    "Yêu cầu xử lý AI đã bị gián đoạn.",
                    0
            );

        } catch (java.net.http.HttpTimeoutException e) {
            log.warn("Gemini request timed out: model={}, durationMs={}",
                    model, System.currentTimeMillis() - startTime);
            throw new AiGeminiException("AI đã hết thời gian chờ. Hãy thử lại sau.", 0);

        } catch (IOException e) {

            log.warn(
                    "Gemini connection failed: "
                            + "model={}, exception={}, durationMs={}",
                    model,
                    e.getClass().getSimpleName(),
                    System.currentTimeMillis() - startTime
            );

            throw new AiGeminiException(
                    "Không thể kết nối dịch vụ AI "
                            + "hoặc yêu cầu đã hết thời gian chờ.",
                    0
            );

        } catch (RuntimeException e) {

            log.warn(
                    "Gemini processing failed: "
                            + "model={}, exception={}",
                    model,
                    e.getClass().getSimpleName()
            );

            throw new AiGeminiException(
                    "Không thể xử lý dữ liệu Gemini.",
                    0
            );
        }
    }

    // ==================================================
    // 4. KIEM TRA CAU HINH VA DU LIEU
    // ==================================================

    private void validateRequest(
            String model,
            List<Map<String, Object>> parts
    ) {

        if (!config.enabled()) {

            throw new AiGeminiException(
                    "Chức năng AI chưa được bật.",
                    503
            );
        }

        if (config.apiKey() == null
                || config.apiKey().isBlank()) {

            throw new AiGeminiException(
                    "Chưa cấu hình Gemini API Key.",
                    503
            );
        }

        if (model == null
                || !model.matches("[a-zA-Z0-9._-]+")) {

            throw new AiGeminiException(
                    "Tên model Gemini không hợp lệ.",
                    0
            );
        }

        if (parts == null || parts.isEmpty()) {

            throw new AiGeminiException(
                    "Không có dữ liệu gửi đến AI.",
                    0
            );
        }
    }

    // ==================================================
    // 5. GHI NHAN LOI TU GOOGLE
    // ==================================================

    private void logProviderError(
            String model,
            int httpStatus,
            String body
    ) {

        String providerStatus = "UNKNOWN";
        String reason = "UNKNOWN";

        try {

            Map<?, ?> root =
                    objectMapper.readValue(
                            body,
                            Map.class
                    );

            if (root.get("error")
                    instanceof Map<?, ?> error) {

                providerStatus =
                        safeCode(error.get("status"));

                if (error.get("details")
                        instanceof List<?> details) {

                    for (Object item : details) {

                        if (item instanceof Map<?, ?> detail
                                && detail.get("reason") != null) {

                            reason = safeCode(
                                    detail.get("reason")
                            );

                            break;
                        }
                    }
                }
            }

        } catch (Exception ignored) {

            // Khong ghi raw response de tranh lo du lieu.
        }

        log.warn(
                "Gemini provider error: "
                        + "model={}, HTTP={}, status={}, reason={}",
                model,
                httpStatus,
                providerStatus,
                reason
        );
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
            Map<?, ?> response
    ) {

        if (response == null) {

            throw new AiGeminiException(
                    "AI không trả về dữ liệu.",
                    0
            );
        }

        if (!(response.get("candidates")
                instanceof List<?> candidates)
                || candidates.isEmpty()) {

            throw new AiGeminiException(
                    "AI không trả về kết quả.",
                    0
            );
        }

        if (!(candidates.getFirst()
                instanceof Map<?, ?> candidate)) {

            throw new AiGeminiException(
                    "Cấu trúc kết quả AI không hợp lệ.",
                    0
            );
        }

        String finishReason = safeCode(candidate.get("finishReason"));
        boolean hasContent = candidate.get("content") instanceof Map<?, ?>;
        boolean hasSafetyRatings = candidate.get("safetyRatings") instanceof List<?>;
        log.debug("Gemini candidate: model={}, finishReason={}, hasContent={}, hasSafetyRatings={}",
                model, finishReason, hasContent, hasSafetyRatings);
        boolean blocked = response.get("promptFeedback") instanceof Map<?, ?> feedback
                && feedback.get("blockReason") != null
                && !"BLOCK_REASON_UNSPECIFIED".equals(feedback.get("blockReason"));
        if (candidate.get("safetyRatings") instanceof List<?> ratings) {
            for (Object rating : ratings) {
                if (rating instanceof Map<?, ?> r && Boolean.TRUE.equals(r.get("blocked"))) blocked = true;
            }
        }
        if (blocked) {
            throw new AiGeminiException("Gemini đã chặn nội dung. Vui lòng rà soát bản ghi.", 0);
        }
        if (!"STOP".equals(candidate.get("finishReason"))) {

            throw new AiGeminiException(
                    "AI không trả về kết quả hoàn chỉnh.",
                    0
            );
        }

        if (!(candidate.get("content")
                instanceof Map<?, ?> content)) {
            log.warn("Gemini STOP without content: model={}", model);

            throw new AiGeminiException(
                    "AI không trả về nội dung hợp lệ. Vui lòng thử lại hoặc kiểm tra bản ghi âm.",
                    502
            );
        }

        if (!(content.get("parts")
                instanceof List<?> parts)) {

            throw new AiGeminiException(
                    "Không tìm thấy nội dung phản hồi AI. Vui lòng thử lại hoặc kiểm tra bản ghi âm.",
                    502
            );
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
            if (partData.get("text")
                    instanceof String directText
                    && !directText.isBlank()) {

                value = directText;

            } else if (
                    partData.get("audioTranscription")
                            instanceof Map<?, ?> transcription
                    && transcription.get("text")
                            instanceof String audioText
                    && !audioText.isBlank()
            ) {

                value = audioText;
            }

            // Khong doc trung text va audioTranscription.
            if (value != null) {
                text.append(value);
            }
        }

        String resultText =
                text.toString().strip();

        if (resultText.isBlank()) {

            throw new AiGeminiException(
                    "AI trả về nội dung rỗng. Vui lòng thử lại hoặc kiểm tra bản ghi âm.",
                    502
            );
        }

        // ----------------------------------------------
        // DOC THONG TIN TOKEN
        // ----------------------------------------------

        Map<?, ?> usage =
                response.get("usageMetadata")
                        instanceof Map<?, ?> metadata
                        ? metadata
                        : Map.of();

        return new AiGeminiResult(
                model,
                resultText,
                number(usage.get("promptTokenCount")),
                number(usage.get("candidatesTokenCount")),
                number(usage.get("totalTokenCount"))
        );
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
