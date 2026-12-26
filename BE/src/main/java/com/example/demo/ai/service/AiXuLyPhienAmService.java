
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

    // Gioi han toi da 2 yeu cau AI dong thoi.
    private final Semaphore slots = new Semaphore(2);

    // Ngan xu ly trung trong cung tien trinh Backend.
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

        // 1. Kiem tra quyen truoc khi truy cap du lieu.
        permissions.kiemTra(hop, user);

        // 2. Kiem tra ban ghi am thuoc dung cuoc hop.
        var file = recordings
                .tep(hop, id)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy ghi âm"));

        // 3. Tai su dung ban phien am da ton tai.
        if (transcripts.daCoPhienAm(hop, id)) {

            log
                    .info(
                            "Reuse existing transcription: meetingId={}, recordingId={}",
                            hop,
                            id);

            return transcripts.danhSach(hop);
        }

        // 4. Kiem tra su dong y gui du lieu den AI.
        if (file.dongYGuiAiLuc() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chưa xác nhận được phép gửi ghi âm tới Gemini");
        }

        // 5. Kiem tra cau hinh Gemini.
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

        // 6. Ngan yeu cau xu ly trung cung ban ghi am.
        if (!active.add(id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ghi âm đang được phiên âm");
        }

        try {

            // Kiem tra lai sau khi lay khoa xu ly.
            permissions.kiemTra(hop, user);

            if (transcripts.daCoPhienAm(hop, id)) {

                log
                        .info(
                                "Reuse transcription after lock: meetingId={}, recordingId={}",
                                hop,
                                id);

                return transcripts.danhSach(hop);
            }

            // 7. Gioi han so luong yeu cau AI.
            if (!slots.tryAcquire()) {

                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "AI đang bận, vui lòng thử lại sau");
            }

            try {

                // Kiem tra lai ban ghi am va su dong y
                // truoc khi gui du lieu ra ben ngoai.
                permissions.kiemTra(hop, user);

                var currentFile = recordings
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

                // 8. Goi Gemini.
                var result = gemini
                        .phienAm(
                                storage.doc(currentFile.khoaLuuTru()),
                                currentFile.mimeType());

                // 9. Kiem tra lai quyen truoc khi luu.
                permissions.kiemTra(hop, user);

                try {

                    int inserted = transcripts
                            .luu(
                                    hop,
                                    id,
                                    user,
                                    result);

                    if (inserted != 1) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Không thể lưu phiên âm");
                    }

                } catch (DuplicateKeyException ex) {

                    // Database da co ban phien am tu
                    // mot yeu cau xu ly khac.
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

                // 10. Tra ve danh sach phien am.
                return transcripts.danhSach(hop);

            } finally {

                // Luon giai phong slot AI.
                slots.release();
            }

        } finally {

            // Luon giai phong khoa ghi am.
            active.remove(id);
        }
    }
}
