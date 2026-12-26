package com.example.demo.service;

import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.example.demo.repository.BieuQuyetRepository;

import lombok.RequiredArgsConstructor;

/** Quét các phiên hết hạn rồi giao từng phiên cho Service biểu quyết xử lý. */
@Component
@RequiredArgsConstructor
public class TuDongDongBieuQuyet {

    private static final Logger LOGGER = LoggerFactory.getLogger(TuDongDongBieuQuyet.class);

    private final BieuQuyetRepository bieuQuyetRepository;
    private final BieuQuyetService bieuQuyetService;

    /** Xử lý từng phiên đã đến hạn đóng để ghi nhận kết quả biểu quyết. */
    @Scheduled(fixedDelayString = "${app.bieu-quyet.tu-dong-dong-delay-ms:5000}")
    public void dongCacPhienHetHan() {
        LocalDateTime thoiDiemQuet = LocalDateTime.now();
        // Cô lập lỗi từng phiên để các phiên hết hạn khác vẫn được đóng trong lần quét này.
        for (BieuQuyetRepository.PhienHetHan phien : bieuQuyetRepository.timPhienDangMoDaHetHan(thoiDiemQuet)) {
            try {
                bieuQuyetService.dongBieuQuyetHetHan(phien.getCuocHopId(), phien.getBieuQuyetId());
            } catch (RuntimeException ex) {
                LOGGER.warn("Không thể tự đóng biểu quyết {}", phien.getBieuQuyetId(), ex);
            }
        }
    }
}
