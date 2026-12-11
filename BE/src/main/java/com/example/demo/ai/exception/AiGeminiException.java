package com.example.demo.ai.exception;

public class AiGeminiException extends RuntimeException {
    private final int providerStatus;
    public AiGeminiException(String message, int providerStatus) {
        super(message);
        this.providerStatus = providerStatus;
    }
    public int providerStatus() { return providerStatus; }
}
