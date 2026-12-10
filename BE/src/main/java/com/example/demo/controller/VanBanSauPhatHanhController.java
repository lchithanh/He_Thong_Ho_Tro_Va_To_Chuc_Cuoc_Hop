package com.example.demo.controller;

import com.example.demo.service.VanBanSauPhatHanhService;
import com.example.demo.service.LichSuVanBanPhatHanh;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cuoc-hop/{cuocHopId}/van-ban/{loai}/sau-phat-hanh")
public class VanBanSauPhatHanhController {
    private final VanBanSauPhatHanhService service;
    private final NguoiDungHienTaiService nguoiDungService;

    @PostMapping
    public LichSuVanBanPhatHanh.HieuLuc xuLy(@PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("loai") String loai, @RequestBody VanBanSauPhatHanhService.YeuCau yc, Authentication auth) {
        return service.xuLy(cuocHopId, loai, nguoiDungService.layNguoiDungId(auth), yc);
    }
}
