package com.example.demo.controller;

import com.example.demo.service.DongHoSoCuocHopService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cuoc-hop/{hop}/dong-ho-so")
public class DongHoSoCuocHopController {
    private final DongHoSoCuocHopService service;
    private final NguoiDungHienTaiService nguoiDung;
    @GetMapping
    public DongHoSoCuocHopService.TrangThaiHoSo xem(@PathVariable("hop") int hop, Authentication auth) {
        return service.xem(hop,nguoiDung.layNguoiDungId(auth));
    }
    @PostMapping("/{thaoTac}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void xuLy(@PathVariable("hop") int hop,@PathVariable("thaoTac") String thaoTac,
            @RequestBody DongHoSoCuocHopService.YeuCau yc,Authentication auth) {
        service.xuLy(hop,nguoiDung.layNguoiDungId(auth),thaoTac,yc);
    }
}
