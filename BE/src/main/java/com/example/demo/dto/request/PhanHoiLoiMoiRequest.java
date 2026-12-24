package com.example.demo.dto.request;

import jakarta.validation.constraints.NotNull;

public record PhanHoiLoiMoiRequest(
        @NotNull(message = "Vui lòng chọn xác nhận hoặc từ chối") Boolean thamDu,
        @jakarta.validation.constraints.Size(max = 500) String lyDo,
        @jakarta.validation.constraints.PositiveOrZero Integer phienBanLoiMoi) {
    public PhanHoiLoiMoiRequest(Boolean thamDu) {
        this(thamDu, null, null);
    }
}
