package com.example.demo.controller;

import com.example.demo.dto.response.TheoDoiThongBaoHopResponses;

import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.TheoDoiThongBaoHopService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cuoc-hop/{cuocHopId}/theo-doi-thong-bao")
@RequiredArgsConstructor
public class TheoDoiThongBaoHopController {
    private final TheoDoiThongBaoHopService service;
    private final NguoiDungHienTaiService nguoiDung;

    @GetMapping
    public List<TheoDoiThongBaoHopResponses.Muc> xem(
            @PathVariable Integer cuocHopId,
            Authentication auth) {
        return service.xem(cuocHopId, nguoiDung.layNguoiDungId(auth));
    }
}
