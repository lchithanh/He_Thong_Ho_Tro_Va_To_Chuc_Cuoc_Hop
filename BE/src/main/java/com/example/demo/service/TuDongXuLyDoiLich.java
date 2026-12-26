package com.example.demo.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;

/** Thử chốt đề xuất hết hạn trước khi xét phương án giữ lịch cũ. */
@Component
@RequiredArgsConstructor
class TuDongXuLyDoiLich {
    private static final Logger LOGGER = LoggerFactory.getLogger(TuDongXuLyDoiLich.class);
    private final LichHopService lichHopService;

    /** Rà các đề xuất đã hết hạn phản hồi để xét chốt từng lịch. */
    @Scheduled(fixedDelayString = "${app.doi-lich.tu-dong-xu-ly-delay-ms:5000}")
    public void xuLyCacLichHetHan() {
        for (Integer lichHopId : lichHopService.layDoiLichHetHan()) {
            try {
                if (!thuChotLich(lichHopId)) {
                    lichHopService.xuLyKhiKhongChotDuocDoiLich(lichHopId);
                }
            } catch (RuntimeException ex) {
                LOGGER.warn("Không thể xử lý tự động yêu cầu dời lịch {}", lichHopId, ex);
            }
        }
    }

    /** Khi gặp xung đột, kết thúc lần thử trước khi giao Service xử lý lịch cũ. */
    private boolean thuChotLich(Integer lichHopId) {
        try {
            return lichHopService.tuChotDoiLichHetHan(lichHopId);
        } catch (ResponseStatusException ex) {
            // Chỉ xung đột nghiệp vụ mới cho phép xét giữ lịch cũ sau khi giao dịch chốt đã rollback.
            if (ex.getStatusCode() == HttpStatus.CONFLICT) {
                return false;
            }
            throw ex;
        }
    }
}
