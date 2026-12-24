package com.example.demo.ai.dto;

public record AiGeminiResult(
        String model,
        String text,
        Integer promptTokens,
        Integer outputTokens,
        Integer totalTokens,
        String canhBao) {
    public AiGeminiResult(
            String model,
            String text,
            Integer promptTokens,
            Integer outputTokens,
            Integer totalTokens) {
        this(model, text, promptTokens, outputTokens, totalTokens, null);
    }
}
