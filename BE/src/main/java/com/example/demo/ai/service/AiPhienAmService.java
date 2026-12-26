package com.example.demo.ai.service;

import com.example.demo.ai.client.AiGeminiClient;
import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;
import org.springframework.stereotype.Service;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
/** Gọi Gemini để chuyển dữ liệu âm thanh thành văn bản phiên âm. */
public class AiPhienAmService {
    private final AiGeminiClient client;
    private final AiGeminiConfig config;
    // Giới hạn nội bộ cho yêu cầu inline, không phải hạn mức của Google.
    public static final int MAX_AUDIO_BYTES = 10 * 1024 * 1024;
    private static final Set<String> TYPES = Set
            .of(
                    "audio/mp4",
                    "audio/mpeg",
                    "audio/wav",
                    "audio/webm",
                    "audio/ogg",
                    "audio/flac");

    public AiPhienAmService(AiGeminiClient client, AiGeminiConfig config) {
        this.client = client;
        this.config = config;
    }

    /** Gửi dữ liệu âm thanh và loại MIME đến client AI để phiên âm. */
    public AiGeminiResult phienAm(byte[] audio, String mimeType) {
        if (audio == null
                || audio.length == 0
                || audio.length > MAX_AUDIO_BYTES
                || mimeType == null
                || !TYPES.contains(mimeType))
            throw new IllegalArgumentException("File âm thanh không hợp lệ hoặc vượt 10 MiB.");
        return client
                .generate(
                        config.transcriptionModel(),
                        List
                                .of(
                                        Map
                                                .of(
                                                        "text",
                                                        "Transcribe this audio in Vietnamese. Preserve the original spoken content. Do not summarize, translate or invent missing information."),
                                        Map
                                                .of(
                                                        "inlineData",
                                                        Map
                                                                .of(
                                                                        "mimeType",
                                                                        mimeType,
                                                                        "data",
                                                                        Base64
                                                                                .getEncoder()
                                                                                .encodeToString(
                                                                                        audio)))));
    }
}
