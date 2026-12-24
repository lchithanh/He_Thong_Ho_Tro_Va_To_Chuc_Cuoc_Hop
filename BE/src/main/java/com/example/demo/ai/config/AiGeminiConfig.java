
package com.example.demo.ai.config;

import jakarta.annotation.PostConstruct;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AiGeminiConfig {

    private static final Logger log = LoggerFactory.getLogger(AiGeminiConfig.class);

    // ==================================================
    // 1. CAU HINH CHUNG
    // ==================================================

    @Value("${ai.gemini.enabled:true}")
    private boolean enabled;

    @Value("${ai.gemini.api-key:${GEMINI_API_KEY:}}")
    private String apiKey;

    // ==================================================
    // 2. MODEL PHIEN AM
    // ==================================================

    @Value("${ai.gemini.transcription-model:gemini-transcribe-1}")
    private String transcriptionModel;

    @Value("${ai.gemini.transcription-fallback-model:gemini-3.5-transcribe}")
    private String transcriptionFallbackModel;

    // ==================================================
    // 3. MODEL PHAN TICH
    // ==================================================

    @Value("${ai.gemini.analysis-model:gemini-3.5-flash-lite}")
    private String analysisModel;

    @Value("${ai.gemini.analysis-fallback-model:gemini-3.1-flash-lite}")
    private String analysisFallbackModel;

    // ==================================================
    // 4. KHOI TAO CAU HINH
    // ==================================================

    @PostConstruct
    public void init() {

        apiKey = normalize(apiKey);

        transcriptionModel = normalize(transcriptionModel);

        transcriptionFallbackModel = normalize(transcriptionFallbackModel);

        analysisModel = normalize(analysisModel);

        analysisFallbackModel = normalize(analysisFallbackModel);

        log
                .info(
                        "Gemini config: enabled={}, keyConfigured={}",
                        enabled,
                        !apiKey.isBlank());

        log
                .info(
                        "Gemini transcription: primary={}, fallback={}",
                        transcriptionModel,
                        transcriptionFallbackModel);

        log
                .info(
                        "Gemini analysis: primary={}, fallback={}",
                        analysisModel,
                        analysisFallbackModel);

        if (enabled && apiKey.isBlank()) {

            log
                    .warn(
                            "Gemini enabled but API key is missing");
        }
    }

    private static String normalize(String value) {

        return value == null ? "" : value.strip();
    }

    // ==================================================
    // 5. GETTER
    // ==================================================

    public boolean enabled() {
        return enabled;
    }

    public String apiKey() {
        return apiKey;
    }

    public String transcriptionModel() {
        return transcriptionModel;
    }

    public String transcriptionFallbackModel() {
        return transcriptionFallbackModel;
    }

    public String analysisModel() {
        return analysisModel;
    }

    public String analysisFallbackModel() {
        return analysisFallbackModel;
    }

    // ==================================================
    // 6. XAC DINH MODEL DU PHONG
    // ==================================================

    public String fallbackModelFor(String model) {

        if (model == null || model.isBlank()) {
            return null;
        }

        if (model.equals(transcriptionModel)) {
            return transcriptionFallbackModel;
        }

        if (model.equals(analysisModel)) {
            return analysisFallbackModel;
        }

        return null;
    }
}
