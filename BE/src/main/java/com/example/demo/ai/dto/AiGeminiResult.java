package com.example.demo.ai.dto;

public record AiGeminiResult(String model, String text, Integer promptTokens,
                             Integer outputTokens, Integer totalTokens) {}
