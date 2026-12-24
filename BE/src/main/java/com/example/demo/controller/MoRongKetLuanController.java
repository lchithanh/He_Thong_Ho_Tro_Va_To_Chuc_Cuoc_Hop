package com.example.demo.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.MoRongKetLuanService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cuoc-hop/{cuocHopId}/ket-luan")
@RequiredArgsConstructor
public class MoRongKetLuanController {
    private final MoRongKetLuanService service;
    private final NguoiDungHienTaiService nguoiDung;

    @GetMapping("/phien-ban")
    public Object phienBan(@PathVariable Integer cuocHopId, Authentication auth) {
        return service.lichSu(cuocHopId, nguoiDung.layNguoiDungId(auth));
    }
}
