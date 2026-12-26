package com.example.demo.ai.controller;

import com.example.demo.ai.dto.response.AiSoanThaoBienBanResponses;
import com.example.demo.ai.dto.response.AiTacVuNenResponses;

import com.example.demo.ai.exception.AiGeminiException;
import com.example.demo.ai.service.AiSoanThaoBienBanService;
import com.example.demo.ai.service.AiTacVuNenService;
import com.example.demo.service.NguoiDungHienTaiService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai/cuoc-hop/{cuocHopId}/bien-ban")
/** HTTP API cho việc tạo, theo dõi và xem lịch sử dự thảo biên bản bằng AI. */
public class AiSoanThaoBienBanController {
    private final AiSoanThaoBienBanService service;
    private final NguoiDungHienTaiService users;
    private final AiTacVuNenService jobs;

    public AiSoanThaoBienBanController(
            AiSoanThaoBienBanService service,
            NguoiDungHienTaiService users,
            AiTacVuNenService jobs) {
        this.service = service;
        this.users = users;
        this.jobs = jobs;
    }

    public record YeuCau(boolean dongYGuiAI, String cheDo, boolean taoLai) {
    }

    @PostMapping("/du-thao")
    /** Tạo dự thảo biên bản đồng bộ sau khi nhận yêu cầu từ thư ký. */
    public AiSoanThaoBienBanResponses.DuThao taoDuThao(
            @PathVariable int cuocHopId,
            @RequestBody YeuCau request,
            Authentication authentication) {
        return service
                .taoDuThao(
                        cuocHopId,
                        users.layNguoiDungId(authentication),
                        request != null && request.dongYGuiAI(),
                        request == null ? null : request.cheDo(),
                        request != null && request.taoLai());
    }

    @PostMapping("/tac-vu")
    /** Đăng ký tạo dự thảo dưới dạng tác vụ nền. */
    public ResponseEntity<AiTacVuNenResponses.TacVu> guiTacVu(
            @PathVariable int cuocHopId,
            @RequestBody YeuCau request,
            Authentication auth) {
        int user = users.layNguoiDungId(auth);
        if (request == null)
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thiếu yêu cầu dự thảo.");
        String mode = request.cheDo() == null ? "CHUYEN_SAU" : request.cheDo();
        if (!List.of("NHANH", "CHUYEN_SAU", "HE_THONG").contains(mode)
                || (!"HE_THONG".equals(mode) && !request.dongYGuiAI()))
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chế độ hoặc xác nhận gửi AI không hợp lệ.");
        return ResponseEntity
                .accepted()
                .body(
                        jobs
                                .gui(
                                        cuocHopId,
                                        user,
                                        "BIEN_BAN",
                                        mode,
                                        () -> service
                                                .taoDuThao(
                                                        cuocHopId,
                                                        user,
                                                        request.dongYGuiAI(),
                                                        mode,
                                                        request.taoLai())));
    }

    @GetMapping("/tac-vu")
    /** Trả về trạng thái tác vụ tạo dự thảo đang chạy. */
    public ResponseEntity<AiTacVuNenResponses.TacVu> xemTacVu(
            @PathVariable int cuocHopId,
            Authentication auth) {
        var job = jobs.xem(cuocHopId, users.layNguoiDungId(auth), "BIEN_BAN");
        return job == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(job);
    }

    @GetMapping("/du-thao")
    /** Lấy lịch sử các dự thảo của cuộc họp hiện tại. */
    public List<AiSoanThaoBienBanResponses.DuThao> lichSu(
            @PathVariable int cuocHopId,
            Authentication authentication) {
        return service.lichSu(cuocHopId, users.layNguoiDungId(authentication));
    }

    @ExceptionHandler(AiGeminiException.class)
    public ResponseEntity<Map<String, Object>> providerError(AiGeminiException error) {
        return ResponseEntity.status(error.httpStatus()).body(error.safeBody());
    }
}
