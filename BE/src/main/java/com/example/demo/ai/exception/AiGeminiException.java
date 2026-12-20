package com.example.demo.ai.exception;

import java.util.LinkedHashMap;
import java.util.Map;

/** Only safe, application-defined messages are exposed; never provider payloads or API keys. */
public class AiGeminiException extends RuntimeException {
    private final int providerStatus;
    private final String code;

    public AiGeminiException(String message, int providerStatus) {
        this(message, providerStatus, switch (providerStatus) {
            case 400 -> "AI_BAD_REQUEST";
            case 401 -> "AI_AUTHENTICATION";
            case 403 -> "AI_PERMISSION";
            case 404 -> "AI_MODEL_NOT_FOUND";
            case 408 -> "AI_TIMEOUT";
            case 413 -> "AI_INPUT_TOO_LARGE";
            case 429 -> "AI_RATE_LIMIT";
            case 500, 502, 503, 504 -> "AI_PROVIDER_UNAVAILABLE";
            default -> "AI_RESPONSE_INVALID";
        });
    }

    public AiGeminiException(String message, int providerStatus, String code) {
        super(message);
        this.providerStatus = providerStatus;
        this.code = code;
    }

    public int providerStatus() { return providerStatus; }
    public String code() { return code; }
    public boolean transientProviderFailure() {
        return "AI_PROVIDER_UNAVAILABLE".equals(code);
    }
    public int httpStatus() {
        return switch (code) {
            case "AI_RATE_LIMIT", "AI_RATE_LIMIT_COOLDOWN" -> 429;
            case "AI_DISABLED", "AI_KEY_MISSING", "AI_CIRCUIT_OPEN" -> 503;
            case "AI_TIMEOUT" -> 504;
            default -> 502;
        };
    }

    public Map<String, Object> safeBody() {
        var body = new LinkedHashMap<String, Object>();
        body.put("message", getMessage());
        body.put("code", code);
        if (providerStatus > 0) body.put("providerStatus", providerStatus);
        return body;
    }

    public String diagnostic() {
        return getMessage() + " [" + code
                + (providerStatus > 0 ? ", Gemini HTTP " + providerStatus : "") + "]";
    }
}
