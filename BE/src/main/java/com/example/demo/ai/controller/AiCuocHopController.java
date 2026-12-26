package com.example.demo.ai.controller;

import com.example.demo.ai.service.*;
import com.example.demo.ai.exception.AiGeminiException;
import com.example.demo.service.NguoiDungHienTaiService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestController
@RequestMapping("/api/ai/cuoc-hop/{cuocHopId}")
/** HTTP API quản lý ghi âm và phiên âm AI trong một cuộc họp. */
public class AiCuocHopController {
    private final AiGhiAmCuocHopService recordings;
    private final AiXuLyPhienAmService processing;
    private final AiHoSoPhienAmService transcripts;
    private final NguoiDungHienTaiService users;

    public AiCuocHopController(
            AiGhiAmCuocHopService recordings,
            AiXuLyPhienAmService processing,
            AiHoSoPhienAmService transcripts,
            NguoiDungHienTaiService users) {
        this.recordings = recordings;
        this.processing = processing;
        this.transcripts = transcripts;
        this.users = users;
    }

    @GetMapping("/ghi-am")
    /** Lấy danh sách tệp ghi âm của cuộc họp. */
    public Object recordings(@PathVariable int cuocHopId, Authentication auth) {
        return recordings.danhSach(cuocHopId, users.layNguoiDungId(auth));
    }

    @PostMapping(value = "/ghi-am", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    /** Nhận các tệp ghi âm mới và lưu metadata. */
    public Object upload(
            @PathVariable int cuocHopId,
            @RequestParam MultipartFile file,
            @RequestParam(defaultValue = "false") boolean dongYGuiAi,
            Authentication auth) {
        return recordings.upload(cuocHopId, users.layNguoiDungId(auth), file, dongYGuiAi);
    }

    @PostMapping("/ghi-am/{gaId}/phien-am")
    /** Đưa một bản ghi âm vào luồng phiên âm AI. */
    public Object process(
            @PathVariable int cuocHopId,
            @PathVariable int gaId,
            Authentication auth) {
        return processing.phienAm(cuocHopId, gaId, users.layNguoiDungId(auth));
    }

    @GetMapping("/phien-am")
    /** Lấy danh sách phiên âm của cuộc họp. */
    public Object transcripts(@PathVariable int cuocHopId, Authentication auth) {
        return transcripts.danhSach(cuocHopId, users.layNguoiDungId(auth));
    }

    public record HieuChinh(int phienBan, String noiDungHieuChinh) {
    }

    @PutMapping("/phien-am/{paId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    /** Hiệu chỉnh nội dung phiên âm theo phiên bản được gửi lên. */
    public void edit(
            @PathVariable int cuocHopId,
            @PathVariable int paId,
            @RequestBody HieuChinh body,
            Authentication auth) {
        transcripts
                .hieuChinh(
                        cuocHopId,
                        paId,
                        users.layNguoiDungId(auth),
                        body.phienBan(),
                        body.noiDungHieuChinh());
    }

    @ExceptionHandler(AiGeminiException.class)
    public ResponseEntity<Map<String, Object>> providerError(AiGeminiException e) {
        return ResponseEntity.status(e.httpStatus()).body(e.safeBody());
    }
}
