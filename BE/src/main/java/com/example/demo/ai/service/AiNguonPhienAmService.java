package com.example.demo.ai.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.ai.dto.AiYeuCauPhanTich;
import com.example.demo.ai.repository.AiGhiAmRepository;
import com.example.demo.ai.repository.AiPhienAmRepository;

/** Đọc một phiên bản phiên âm làm nguồn cho các tác vụ phân tích AI. */
@Service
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

    /** Lấy và kiểm tra quyền truy cập một bản phiên âm cụ thể. */
    @Transactional(readOnly = true)
    public AiYeuCauPhanTich lay(int hopId, int userId, int phienAmId, int phienBan) {
        permissions.kiemTra(hopId, userId);
        AiPhienAmRepository.PhienAm phienAm = timPhienAm(hopId, phienAmId);
        if (phienAm.phienBan() != phienBan) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phien am da thay doi");
        }
        AiGhiAmRepository.Tep recording = recordings
                .tep(hopId, phienAm.ghiAmId())
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Khong tim thay ghi am"));
        if (recording.dongYGuiAiLuc() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chua co dong y gui AI");
        }
        boolean edited = phienAm.noiDungHieuChinh() != null && !phienAm.noiDungHieuChinh().isBlank();
        return new AiYeuCauPhanTich(
                hopId,
                phienAmId,
                phienBan,
                edited,
                edited ? phienAm.noiDungHieuChinh() : phienAm.noiDungGoc());
    }

    private AiPhienAmRepository.PhienAm timPhienAm(int hopId, int phienAmId) {
        for (AiPhienAmRepository.PhienAm phienAm : transcripts.danhSach(hopId)) {
            if (!java.util.Objects.equals(phienAm.phienAmId(), phienAmId)) {
                continue;
            }
            return phienAm;
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Khong tim thay phien am");
    }
}
