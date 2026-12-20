package com.example.demo.controller;

import java.util.List;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.BieuQuyetLaiService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cuoc-hop/{cuocHopId}/bieu-quyet")
@RequiredArgsConstructor
public class BieuQuyetLaiController {
    private final BieuQuyetLaiService service;
    private final NguoiDungHienTaiService nguoiDung;

    @GetMapping("/lich-su-bieu-quyet-lai")
    public List<BieuQuyetLaiService.Lan> lichSu(@PathVariable Integer cuocHopId, Authentication auth) {
        return service.lichSu(cuocHopId, nguoiDung.layNguoiDungId(auth));
    }

    @PostMapping("/{bieuQuyetId}/bieu-quyet-lai")
    public Map<String, Integer> tao(@PathVariable Integer cuocHopId, @PathVariable Integer bieuQuyetId,
            @RequestBody BieuQuyetLaiService.YeuCau request, Authentication auth) {
        return Map.of("bieuQuyetId", service.tao(cuocHopId, bieuQuyetId, nguoiDung.layNguoiDungId(auth), request));
    }
}
