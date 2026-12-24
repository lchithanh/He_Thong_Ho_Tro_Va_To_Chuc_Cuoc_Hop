package com.example.demo.controller;

import com.example.demo.service.NguoiDungHienTaiService;
import com.example.demo.service.PhatHanhKemTepService;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cuoc-hop/{hop}/van-ban/{loai}/phat-hanh-voi-tep")
public class PhatHanhKemTepController {
    private final PhatHanhKemTepService service;
    private final NguoiDungHienTaiService nguoiDung;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Object phatHanh(
            @PathVariable("hop") int hop,
            @PathVariable("loai") String loai,
            @RequestParam("tep") MultipartFile tep,
            Authentication auth) throws IOException {
        return service.phatHanh(hop, loai, nguoiDung.layNguoiDungId(auth), tep);
    }
}
