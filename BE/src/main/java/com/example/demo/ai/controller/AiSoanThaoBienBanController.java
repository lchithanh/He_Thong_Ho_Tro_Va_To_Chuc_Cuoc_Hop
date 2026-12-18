package com.example.demo.ai.controller;

import com.example.demo.ai.exception.AiGeminiException;
import com.example.demo.ai.service.AiSoanThaoBienBanService;
import com.example.demo.service.NguoiDungHienTaiService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai/cuoc-hop/{cuocHopId}/bien-ban")
public class AiSoanThaoBienBanController {
    private final AiSoanThaoBienBanService service;
    private final NguoiDungHienTaiService users;

    public AiSoanThaoBienBanController(AiSoanThaoBienBanService service,
            NguoiDungHienTaiService users) {
        this.service = service;
        this.users = users;
    }

    public record YeuCau(boolean dongYGuiAI, String cheDo, boolean taoLai) {}

    @PostMapping("/du-thao")
    public AiSoanThaoBienBanService.DuThao taoDuThao(
            @PathVariable int cuocHopId,
            @RequestBody YeuCau request,
            Authentication authentication) {
        return service.taoDuThao(cuocHopId,
                users.layNguoiDungId(authentication),
                request != null && request.dongYGuiAI(),
                request == null ? null : request.cheDo(), request != null && request.taoLai());
    }

    @GetMapping("/du-thao")
    public List<AiSoanThaoBienBanService.DuThao> lichSu(
            @PathVariable int cuocHopId, Authentication authentication) {
        return service.lichSu(cuocHopId, users.layNguoiDungId(authentication));
    }

    @ExceptionHandler(AiGeminiException.class)
    public ResponseEntity<Map<String, String>> providerError(AiGeminiException error) {
        return ResponseEntity.status(error.providerStatus() == 429
                ? HttpStatus.TOO_MANY_REQUESTS : HttpStatus.BAD_GATEWAY)
                .body(Map.of("message", error.getMessage()));
    }
}
