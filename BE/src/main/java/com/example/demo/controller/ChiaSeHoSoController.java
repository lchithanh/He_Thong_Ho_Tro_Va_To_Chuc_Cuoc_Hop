package com.example.demo.controller;

import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.service.ChiaSeHoSoService;
import com.example.demo.service.NguoiDungHienTaiService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
public class ChiaSeHoSoController {
    private final ChiaSeHoSoService chiaSe;
    private final NguoiDungHienTaiService hienTai;

    @PostMapping("/api/cuoc-hop/{cuocHopId}/ho-so-phong-hop/thong-bao")
    public Map<String, Integer> gui(@PathVariable Integer cuocHopId, Authentication auth) {
        int soNguoiNhan = chiaSe.gui(cuocHopId, hienTai.layNguoiDungId(auth));
        return Map.of("soNguoiNhan", soNguoiNhan);
    }
}
