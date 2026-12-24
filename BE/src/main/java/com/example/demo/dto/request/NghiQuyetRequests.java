package com.example.demo.dto.request;

public final class NghiQuyetRequests {
    private NghiQuyetRequests() {
    }

    public record NoiDung(Integer nghiQuyetChaId, String tieuDe, String noiDung) {
    }
}
