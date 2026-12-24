package com.example.demo.dto.request;

import java.time.LocalDateTime;

public final class GiaHanCuocHopRequests {
    private GiaHanCuocHopRequests() {
    }

    public record YeuCau(LocalDateTime ketThucDangHieuLuc, Integer soPhut, String lyDo) {
    }
}
