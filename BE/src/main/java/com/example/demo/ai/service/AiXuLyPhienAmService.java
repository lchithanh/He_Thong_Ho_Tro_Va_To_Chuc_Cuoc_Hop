
package com.example.demo.ai.service;

import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Semaphore;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.ai.repository.AiGhiAmRepository;
import com.example.demo.ai.repository.AiPhienAmRepository;

/** Điều phối việc gửi tệp ghi âm của cuộc họp đến dịch vụ AI để phiên âm. */
@Service
public class AiXuLyPhienAmService {

    private static final Logger log = LoggerFactory.getLogger(AiXuLyPhienAmService.class);

    private final AiQuyenCuocHopService permissions;
    private final AiGhiAmRepository recordings;
    private final AiPhienAmRepository transcripts;
    private final AiLuuTruGhiAmService storage;
    private final AiPhienAmService gemini;
    private final AiGeminiConfig config;

    // Giới hạn số yêu cầu AI chạy đồng thời trong tiến trình này.
    private final Semaphore slots = new Semaphore(2);

    // Chặn hai yêu cầu phiên âm cùng một bản ghi.
    private final Set<Integer> active = ConcurrentHashMap.newKeySet();

    public AiXuLyPhienAmService(
            AiQuyenCuocHopService permissions,
            AiGhiAmRepository recordings,
            AiPhienAmRepository transcripts,
            AiLuuTruGhiAmService storage,
            AiPhienAmService gemini,
            AiGeminiConfig config) {
        this.permissions = permissions;
        this.recordings = recordings;
        this.transcripts = transcripts;
        this.storage = storage;
        this.gemini = gemini;
        this.config = config;
    }

    /** Phiên âm tệp ghi âm và trả về các bản ghi phiên âm theo cuộc họp. */
    public List<AiPhienAmRepository.PhienAm> phienAm(
            int hop,
            int id,
            int user) {

        // Kiểm tra quyền trước khi đọc bản ghi.
        permissions.kiemTra(hop, user);

        // Bản ghi phải thuộc cuộc họp được yêu cầu.
        AiGhiAmRepository.Tep file = recordings
                .tep(hop, id)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy ghi âm"));

        // Dùng lại kết quả đã lưu để tránh gửi âm thanh lần nữa.
        if (transcripts.daCoPhienAm(hop, id)) {

            log
                    .info(
                            "Reuse existing transcription: meetingId={}, recordingId={}",
                            hop,
                            id);

            return transcripts.danhSach(hop);
        }

        // Kiểm tra sự đồng ý của người dùng và cấu hình AI.
        kiemTraDieuKienGuiAi(file);

        // Giữ khóa theo bản ghi trước khi xin lượt xử lý.
        if (!active.add(id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ghi âm đang được phiên âm");
        }

        try {

            // Một yêu cầu khác có thể đã hoàn tất trước khi lấy được khóa.
            permissions.kiemTra(hop, user);

            if (transcripts.daCoPhienAm(hop, id)) {

                log
                        .info(
                                "Reuse transcription after lock: meetingId={}, recordingId={}",
                                hop,
                                id);

                return transcripts.danhSach(hop);
            }

            // Giới hạn số lượt gọi AI đồng thời.
            if (!slots.tryAcquire()) {

                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "AI đang bận, vui lòng thử lại sau");
            }

            try {

                // Kiểm tra lại bản ghi và sự đồng ý
                // ngay trước khi gửi âm thanh ra ngoài.
                permissions.kiemTra(hop, user);

                AiGhiAmRepository.Tep currentFile = recordings
                        .tep(hop, id)
                        .orElseThrow(
                                () -> new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Không tìm thấy ghi âm"));

                if (currentFile.dongYGuiAiLuc() == null) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Chưa xác nhận được phép gửi ghi âm tới Gemini");
                }

                if (transcripts.daCoPhienAm(hop, id)) {
                    return transcripts.danhSach(hop);
                }

                log
                        .info(
                                "Start transcription: meetingId={}, recordingId={}, userId={}",
                                hop,
                                id,
                                user);

                // Gửi âm thanh để phiên âm.
                AiGeminiResult result = gemini
                        .phienAm(
                                storage.doc(currentFile.khoaLuuTru()),
                                currentFile.mimeType());

                // Kiểm tra lại quyền vì việc phiên âm có thể mất nhiều thời gian.
                permissions.kiemTra(hop, user);

                try {

                    int inserted = transcripts
                            .luu(hop,
                                    id,
                                    user,
                                    result);

                    if (inserted != 1) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Không thể lưu phiên âm");
                    }

                } catch (DuplicateKeyException ex) {

                    // Một yêu cầu khác đã lưu kết quả
                    // trong lúc chờ phản hồi.
                    permissions.kiemTra(hop, user);

                    if (transcripts.daCoPhienAm(hop, id)) {

                        log
                                .info(
                                        "Duplicate transcription prevented: meetingId={}, recordingId={}",
                                        hop,
                                        id);

                        return transcripts.danhSach(hop);
                    }

                    throw ex;
                }

                log
                        .info(
                                "Transcription saved: meetingId={}, recordingId={}, model={}, totalTokens={}",
                                hop,
                                id,
                                result.model(),
                                result.totalTokens());

                // Trả về danh sách phiên âm mới nhất.
                return transcripts.danhSach(hop);

            } finally {

                // Trả lại lượt xử lý kể cả khi có lỗi.
                slots.release();
            }

        } finally {

            // Nhả khóa bản ghi để có thể thử lại.
            active.remove(id);
        }
    }

    private void kiemTraDieuKienGuiAi(AiGhiAmRepository.Tep file) {
        if (file.dongYGuiAiLuc() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chưa xác nhận được phép gửi ghi âm tới Gemini");
        }

        // Kiểm tra cấu hình Gemini.
        if (!config.enabled()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chức năng AI chưa được bật.");
        }
        if (config.apiKey() == null || config.apiKey().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chưa cấu hình Gemini API Key.");
        }
    }
}
