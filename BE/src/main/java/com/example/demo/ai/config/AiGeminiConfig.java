package com.example.demo.ai.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AiGeminiConfig {
    @Value("${ai.gemini.enabled:false}") private boolean enabled;
    @Value("${GEMINI_API_KEY:}") private String apiKey;
    @Value("${ai.gemini.transcription-model:gemini-transcribe-1}") private String transcriptionModel;
    @Value("${ai.gemini.analysis-model:gemini-3.8-flash}") private String analysisModel;

    public boolean enabled() { return enabled; }
    public String apiKey() { return apiKey; }
    public String transcriptionModel() { return transcriptionModel; }
    public String analysisModel() { return analysisModel; }
}
