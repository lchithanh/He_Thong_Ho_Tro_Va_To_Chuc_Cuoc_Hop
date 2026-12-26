package com.example.demo.ai.controller;

import com.example.demo.ai.service.AiXuLyPhanTichService;
import com.example.demo.ai.service.AiLichSuPhanTichService;
import com.example.demo.ai.exception.AiGeminiException;
import com.example.demo.service.NguoiDungHienTaiService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestController
@RequestMapping("/api/ai/cuoc-hop/{cuocHopId}/phan-tich")
/** HTTP API cho phân tích phiên âm và tra cứu kết quả phân tích AI. */
public class AiPhanTichController {
    private final AiXuLyPhanTichService processing;
    private final AiLichSuPhanTichService history;
    private final NguoiDungHienTaiService users;

    public AiPhanTichController(
            AiXuLyPhanTichService processing,
            AiLichSuPhanTichService history,
            NguoiDungHienTaiService users) {
        this.processing = processing;
        this.history = history;
        this.users = users;
    }

    public record YeuCau(int phienAmId, int phienBan, boolean dongYPhanTich) {
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    /** Bắt đầu phân tích một phiên âm theo yêu cầu của người dùng. */
    public Object phanTich(
            @PathVariable int cuocHopId,
            @RequestBody YeuCau body,
            Authentication auth) {
        int userId = users.layNguoiDungId(auth);
        if (body.phienAmId() <= 0 || body.phienBan() <= 0 || !body.dongYPhanTich())
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Can phien am, phien ban va dong y phan tich");
        return processing.phanTich(cuocHopId, userId, body.phienAmId(), body.phienBan());
    }

    @GetMapping
    /** Liệt kê lịch sử phân tích của cuộc họp. */
    public Object danhSach(
            @PathVariable int cuocHopId,
            @RequestParam(defaultValue = "0") int page,
            Authentication auth) {
        return history.danhSach(cuocHopId, users.layNguoiDungId(auth), page);
    }

    @GetMapping("/{id}")
    /** Trả về chi tiết một kết quả phân tích. */
    public Object chiTiet(@PathVariable int cuocHopId, @PathVariable int id, Authentication auth) {
        return history.chiTiet(cuocHopId, users.layNguoiDungId(auth), id);
    }

    @ExceptionHandler(AiGeminiException.class)
    public ResponseEntity<Map<String, Object>> providerError(AiGeminiException e) {
        return ResponseEntity.status(e.httpStatus()).body(e.safeBody());
    }
}
