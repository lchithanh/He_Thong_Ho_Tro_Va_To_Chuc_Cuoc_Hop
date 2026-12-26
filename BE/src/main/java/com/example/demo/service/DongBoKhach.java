package com.example.demo.service;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import lombok.RequiredArgsConstructor;

/** Theo dõi thay đổi của cuộc họp để cập nhật đúng kênh của khách mời sau khi lưu. */
@Service
@RequiredArgsConstructor
public class DongBoKhach {
    private final org.springframework.messaging.simp.SimpMessagingTemplate stomp;
    private final org.springframework.jdbc.core.simple.JdbcClient db;

    public record Hop(Integer id) {
    }

    @TransactionalEventListener(fallbackExecution = true)
    public void capNhatHop(Hop e) {
        db
                .sql(
                        "SELECT DISTINCT khach_moi_id FROM khach_moi_cuoc_hop WHERE cuoc_hop_id=? AND trang_thai_moi <> 'DA_HUY'")
                .param(e.id())
                .query(Integer.class)
                .list()
                .forEach(id -> sauKhiLuu(new ThayDoi(id)));
    }

    private final TaiKhoanKhachService taiKhoan;
    private final ConcurrentHashMap<SseEmitter, Integer> kenh = new ConcurrentHashMap<>();

    public record ThayDoi(Integer khachId) {
    }

    public SseEmitter theoDoi(String token) {
        int id = taiKhoan.chuPhien(token);
        SseEmitter s = new SseEmitter(55000L);
        s.onCompletion(() -> kenh.remove(s));
        s.onError(e -> kenh.remove(s));
        s.onTimeout(() -> {
            kenh.remove(s);
            s.complete();
        });
        kenh.put(s, id);
        gui(s, "ready");
        return s;
    }

    // Không gửi dữ liệu cuộc họp trên kênh này. API tải lại luôn xác thực phiên và quyền.
    @TransactionalEventListener(fallbackExecution = true)
    public void sauKhiLuu(ThayDoi e) {
        try {
            stomp.convertAndSendToUser("khach-" + e.khachId(), "/queue/cap-nhat", "KHACH_CAP_NHAT");
        } catch (org.springframework.messaging.MessagingException ignored) {
            /* Client tự đồng bộ định kỳ. */ }
        kenh.forEach((s, id) -> {
            if (id.equals(e.khachId())) {
                gui(s, "refresh");
            }
        });
    }

    private void gui(SseEmitter s, String signal) {
        try {
            s.send(SseEmitter.event().data(signal));
        } catch (IOException | IllegalStateException ex) {
            kenh.remove(s);
        }
    }
}
