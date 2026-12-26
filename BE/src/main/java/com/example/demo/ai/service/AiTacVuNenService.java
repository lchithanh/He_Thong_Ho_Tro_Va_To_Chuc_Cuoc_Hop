package com.example.demo.ai.service;

import com.example.demo.ai.dto.response.AiTacVuNenResponses.TacVu;

import com.example.demo.ai.exception.AiGeminiException;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;
import java.util.function.Supplier;

/** Ephemeral bounded job queue. Source data and official records remain in their existing stores. */
@Service
/** Quản lý các tác vụ AI chạy nền và trạng thái gửi qua WebSocket. */
public class AiTacVuNenService {
    private static final Logger log = LoggerFactory.getLogger(AiTacVuNenService.class);

    private record Khoa(int hop, int user, String loai) {
    }

    private final Map<Khoa, TacVu> jobs = new HashMap<>();
    private final ThreadPoolExecutor workers = new ThreadPoolExecutor(
            2,
            2,
            0L,
            TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(8),
            new ThreadPoolExecutor.AbortPolicy());
    private final AiQuyenCuocHopService quyen;
    private final SimpMessagingTemplate ws;

    public AiTacVuNenService(AiQuyenCuocHopService quyen, SimpMessagingTemplate ws) {
        this.quyen = quyen;
        this.ws = ws;
    }

    private static boolean busy(TacVu j) {
        return j != null && Set.of("CHO_XU_LY", "DANG_XU_LY").contains(j.trangThai());
    }

    private void prune() {
        Instant cutoff = Instant.now().minusSeconds(1200);
        jobs.values().removeIf(j -> !busy(j) && j.capNhat().isBefore(cutoff));
    }

    /** Lấy trạng thái tác vụ nền hiện tại của người dùng và cuộc họp. */
    public TacVu xem(int hop, int user, String loai) {
        quyen.kiemTra(hop, user);
        synchronized (jobs) {
            prune();
            return jobs.get(new Khoa(hop, user, loai));
        }
    }

    /** Đăng ký và khởi chạy một tác vụ AI nền nếu chưa có tác vụ trùng. */
    public TacVu gui(int hop, int user, String loai, String cheDo, Supplier<?> work) {
        quyen.kiemTra(hop, user);
        var key = new Khoa(hop, user, loai);
        synchronized (jobs) {
            prune();
            var old = jobs.get(key);
            if (busy(old))
                return old;
            if (old == null && jobs.size() >= 128)
                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Hàng đợi AI đang đầy. Hãy thử lại sau.");
            var j = new TacVu(
                    UUID.randomUUID().toString(),
                    "CHO_XU_LY",
                    cheDo,
                    Instant.now(),
                    null,
                    null);
            jobs.put(key, j);
            try {
                workers.execute(() -> xuLy(key, j, work));
            } catch (RejectedExecutionException e) {
                if (old == null)
                    jobs.remove(key);
                else
                    jobs.put(key, old);
                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Hàng đợi AI đang bận. Hãy thử lại sau.");
            }
            return j;
        }
    }

    private void xuLy(Khoa k, TacVu j, Supplier<?> work) {
        capNhat(k, j, "DANG_XU_LY", null, null);
        try {
            quyen.kiemTra(k.hop(), k.user());
            Object result = work.get();
            quyen.kiemTra(k.hop(), k.user());
            capNhat(k, j, "HOAN_THANH", result, null);
        } catch (AiGeminiException e) {
            var error = new LinkedHashMap<String, Object>(e.safeBody());
            error.put("httpStatus", e.httpStatus());
            capNhat(k, j, "LOI", null, error);
        } catch (ResponseStatusException e) {
            capNhat(
                    k,
                    j,
                    "LOI",
                    null,
                    Map
                            .of(
                                    "message",
                                    Objects.toString(e.getReason(), "Không thể xử lý tác vụ."),
                                    "httpStatus",
                                    e.getStatusCode().value(),
                                    "code",
                                    "AI_NGHIEP_VU"));
        } catch (RuntimeException e) {
            log
                    .error(
                            "AI background job failed: kind={}, job={}, exception={}",
                            k.loai(),
                            j.id(),
                            e.getClass().getSimpleName());
            capNhat(
                    k,
                    j,
                    "LOI",
                    null,
                    Map
                            .of(
                                    "message",
                                    "Máy chủ không xử lý được tác vụ. Kiểm tra nhật ký Backend.",
                                    "httpStatus",
                                    500,
                                    "code",
                                    "AI_INTERNAL"));
        }
    }

    private void capNhat(Khoa k, TacVu j, String state, Object result, Map<String, Object> error) {
        synchronized (jobs) {
            var current = jobs.get(k);
            if (current == null || !current.id().equals(j.id()))
                return;
            jobs.put(k, new TacVu(j.id(), state, j.cheDo(), Instant.now(), result, error));
        }
        // Only a private signal, never meeting contents or error details in WebSocket.
        try {
            ws
                    .convertAndSendToUser(
                            Integer.toString(k.user()),
                            "/queue/cap-nhat",
                            "AI_TAC_VU_" + state);
        } catch (RuntimeException e) {
            log.debug("AI job signal unavailable: {}", j.id());
        }
    }

    @PreDestroy
    /** Đóng worker pool khi ứng dụng dừng. */
    public void shutdown() {
        workers.shutdownNow();
    }
}
