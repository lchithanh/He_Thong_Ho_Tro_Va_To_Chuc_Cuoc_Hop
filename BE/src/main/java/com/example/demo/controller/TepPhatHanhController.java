package com.example.demo.controller;

import com.example.demo.dto.response.TepPhatHanhResponses;

import com.example.demo.service.KhoHoSoService;

import com.example.demo.service.NguoiDungHienTaiService;
import com.example.demo.service.TepPhatHanhService;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cuoc-hop/{hop}/van-ban/{loai}/tep-chinh-thuc")
public class TepPhatHanhController {
    private final KhoHoSoService kho;
    private final TepPhatHanhService service;
    private final NguoiDungHienTaiService nguoi;

    @GetMapping
    public TepPhatHanhResponses.DanhSach xem(
            @PathVariable("hop") int hop,
            @PathVariable("loai") String loai,
            Authentication auth) {
        return service.danhSach(hop, loai, nguoi.layNguoiDungId(auth));
    }

    @PostMapping("/{v}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void luu(
            @PathVariable("hop") int hop,
            @PathVariable("loai") String loai,
            @PathVariable("v") int v,
            @RequestParam("tep") MultipartFile tep,
            Authentication auth) throws IOException {
        service.luu(hop, loai, nguoi.layNguoiDungId(auth), v, tep);
    }

    @GetMapping("/{v}")
    public ResponseEntity<byte[]> tai(
            @PathVariable("hop") int hop,
            @PathVariable("loai") String loai,
            @PathVariable("v") int v,
            @RequestParam(defaultValue = "false") boolean xemTruoc,
            Authentication auth) {
        var data = service.tai(hop, loai, nguoi.layNguoiDungId(auth), v);
        kho.ghi(hop, nguoi.layNguoiDungId(auth), loai + "-" + hop + "-v" + v + ".pdf", xemTruoc);
        return ResponseEntity
                .ok()
                .contentType(MediaType.APPLICATION_PDF)
                .cacheControl(CacheControl.noStore())
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=" + loai + "-" + hop + "-v" + v + ".pdf")
                .body(data);
    }
}
