package com.example.demo.ai.client;

import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.ai.exception.AiGeminiException;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Component
public class AiGeminiClient {
    private final AiGeminiConfig config;
    private final RestClient client;

    public AiGeminiClient(AiGeminiConfig config) {
        this.config = config;
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15)).build());
        factory.setReadTimeout(Duration.ofMinutes(5));
        this.client = RestClient.builder().baseUrl("https://generativelanguage.googleapis.com/v1beta")
                .requestFactory(factory).build();
    }

    public AiGeminiResult generate(String model, List<Map<String, Object>> parts) {
        if (!config.enabled() || config.apiKey().isBlank())
            throw new AiGeminiException("AI chưa được bật hoặc chưa cấu hình khóa.", 0);
        if (model == null || !model.matches("[a-zA-Z0-9._-]+"))
            throw new AiGeminiException("Model AI không hợp lệ.", 0);
        try {
            var response = client.post().uri("/models/{model}:generateContent", model)
                    .header("x-goog-api-key", config.apiKey())
                    .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                    .body(Map.of("contents", List.of(Map.of("parts", parts))))
                    .retrieve().body(Map.class);
            return parse(model, response);
        } catch (RestClientResponseException e) {
            int status = e.getStatusCode().value();
            throw new AiGeminiException(status == 429 ? "AI vượt hạn mức hoặc giới hạn tần suất."
                    : "Dịch vụ AI từ chối yêu cầu.", status);
        } catch (ResourceAccessException e) {
            throw new AiGeminiException("Không thể kết nối AI hoặc quá thời gian chờ.", 0);
        }
    }

    static AiGeminiResult parse(String model, Map<?, ?> response) {
        if (response == null || !(response.get("candidates") instanceof List<?> candidates)
                || candidates.isEmpty() || !(candidates.getFirst() instanceof Map<?, ?> candidate)
                || !"STOP".equals(candidate.get("finishReason"))
                || !(candidate.get("content") instanceof Map<?, ?> content)
                || !(content.get("parts") instanceof List<?> parts))
            throw new AiGeminiException("AI không trả về kết quả hoàn chỉnh.", 0);
        var text = new StringBuilder();
        for (Object part : parts) {
            if (part instanceof Map<?, ?> p && !Boolean.TRUE.equals(p.get("thought"))
                    && p.get("text") instanceof String value) text.append(value);
        }
        if (text.toString().isBlank())
            throw new AiGeminiException("AI trả về nội dung rỗng.", 0);
        Map<?, ?> usage = response.get("usageMetadata") instanceof Map<?, ?> m ? m : Map.of();
        return new AiGeminiResult(model, text.toString(), number(usage.get("promptTokenCount")),
                number(usage.get("candidatesTokenCount")), number(usage.get("totalTokenCount")));
    }

    private static Integer number(Object value) {
        return value instanceof Number n ? n.intValue() : null;
    }
}
