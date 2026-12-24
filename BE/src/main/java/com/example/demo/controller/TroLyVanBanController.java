package com.example.demo.controller;

import com.example.demo.dto.response.TroLyVanBanResponses;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.TroLyVanBanService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cuoc-hop/{cuocHopId}/tro-ly-van-ban")
@RequiredArgsConstructor
public class TroLyVanBanController {
    private final TroLyVanBanService service;
    private final NguoiDungHienTaiService nguoiDung;

    public record YeuCau(String loai, boolean dungAi, String maNguon) {
    }

    @PostMapping
    public TroLyVanBanResponses.GoiY goiY(
            @PathVariable Integer cuocHopId,
            @RequestBody YeuCau request,
            Authentication auth) {
        return service
                .tao(
                        cuocHopId,
                        nguoiDung.layNguoiDungId(auth),
                        request.loai(),
                        request.dungAi(),
                        request.maNguon());
    }
}
