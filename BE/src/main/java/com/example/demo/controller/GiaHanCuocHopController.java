package com.example.demo.controller;

import com.example.demo.dto.response.GiaHanCuocHopResponses;
import com.example.demo.dto.request.GiaHanCuocHopRequests;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.GiaHanCuocHopService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cuoc-hop/{cuocHopId}/gia-han")
@RequiredArgsConstructor
public class GiaHanCuocHopController {
    private final GiaHanCuocHopService service;
    private final NguoiDungHienTaiService nguoiDung;

    @GetMapping
    public GiaHanCuocHopResponses.DuLieu xem(@PathVariable Integer cuocHopId, Authentication auth) {
        return service.xem(cuocHopId, nguoiDung.layNguoiDungId(auth));
    }

    @PostMapping
    public GiaHanCuocHopResponses.DuLieu giaHan(
            @PathVariable Integer cuocHopId,
            @RequestBody GiaHanCuocHopRequests.YeuCau request,
            Authentication auth) {
        return service.giaHan(cuocHopId, nguoiDung.layNguoiDungId(auth), request);
    }
}
