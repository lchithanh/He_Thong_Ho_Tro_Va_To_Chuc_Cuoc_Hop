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

    @GetMapping("/quyen")
    public VanBanSauPhatHanhService.Quyen quyen(@PathVariable("cuocHopId") Integer cuocHopId, Authentication auth) {
        return service.quyen(cuocHopId, nguoiDungService.layNguoiDungId(auth));
    }

    @PostMapping("/de-nghi")
    @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void deNghi(@PathVariable("cuocHopId") Integer cuocHopId, @PathVariable("loai") String loai,
            @RequestBody VanBanSauPhatHanhService.DeNghi yc, Authentication auth) {
        service.deNghi(cuocHopId, loai, nguoiDungService.layNguoiDungId(auth), yc);
    }

    @PostMapping
    public LichSuVanBanPhatHanh.HieuLuc xuLy(@PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("loai") String loai, @RequestBody VanBanSauPhatHanhService.YeuCau yc, Authentication auth) {
        return service.xuLy(cuocHopId, loai, nguoiDungService.layNguoiDungId(auth), yc);
    }
}
