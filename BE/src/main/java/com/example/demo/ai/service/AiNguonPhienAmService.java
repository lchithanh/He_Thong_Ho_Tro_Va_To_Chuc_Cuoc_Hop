package com.example.demo.ai.service;

import com.example.demo.ai.dto.AiYeuCauPhanTich;
import com.example.demo.ai.repository.AiPhienAmRepository;
import com.example.demo.ai.repository.AiGhiAmRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
/** Đọc một phiên bản phiên âm làm nguồn cho các tác vụ phân tích AI. */
public class AiNguonPhienAmService {
    private final AiQuyenCuocHopService permissions;
    private final AiPhienAmRepository transcripts;
    private final AiGhiAmRepository recordings;

    public AiNguonPhienAmService(
            AiQuyenCuocHopService permissions,
            AiPhienAmRepository transcripts,
            AiGhiAmRepository recordings) {
        this.permissions = permissions;
        this.transcripts = transcripts;
        this.recordings = recordings;
    }

    @Transactional(readOnly = true)
    /** Lấy và kiểm tra quyền truy cập một bản phiên âm cụ thể. */
    public AiYeuCauPhanTich lay(int hopId, int userId, int phienAmId, int phienBan) {
        permissions.kiemTra(hopId, userId);
        var pa = transcripts
                .danhSach(hopId)
                .stream()
                .filter(p -> java.util.Objects.equals(p.phienAmId(), phienAmId))
                .findFirst()
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Khong tim thay phien am"));
        if (pa.phienBan() != phienBan)
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phien am da thay doi");
        var recording = recordings
                .tep(hopId, pa.ghiAmId())
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Khong tim thay ghi am"));
        if (recording.dongYGuiAiLuc() == null)
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chua co dong y gui AI");
        boolean edited = pa.noiDungHieuChinh() != null && !pa.noiDungHieuChinh().isBlank();
        return new AiYeuCauPhanTich(
                hopId,
                phienAmId,
                phienBan,
                edited,
                edited ? pa.noiDungHieuChinh() : pa.noiDungGoc());
    }
}
