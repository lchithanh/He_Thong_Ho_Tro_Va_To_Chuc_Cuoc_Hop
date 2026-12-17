package com.example.demo.controller;

import com.example.demo.service.NghiSuCuocHopService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cuoc-hop/{cuocHopId}/nghi-su")
public class NghiSuCuocHopController {
    private final NghiSuCuocHopService nghiSu;
    private final NguoiDungHienTaiService nguoiDung;

    @GetMapping
    public NghiSuCuocHopService.DanhSach xem(@PathVariable Integer cuocHopId, Authentication auth) {
        return nghiSu.xem(cuocHopId, nguoiDung.layNguoiDungId(auth));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public NghiSuCuocHopService.Muc tao(@PathVariable Integer cuocHopId, @RequestBody NghiSuCuocHopService.NoiDung request, Authentication auth) {
        return nghiSu.tao(cuocHopId, nguoiDung.layNguoiDungId(auth), request);
    }

    @PutMapping("/{mucId}")
    public NghiSuCuocHopService.Muc sua(@PathVariable Integer cuocHopId, @PathVariable Integer mucId,
            @RequestBody NghiSuCuocHopService.NoiDung request, Authentication auth) {
        return nghiSu.sua(cuocHopId, mucId, nguoiDung.layNguoiDungId(auth), request);
    }

    @PostMapping("/{mucId}/trang-thai")
    public NghiSuCuocHopService.Muc chuyen(@PathVariable Integer cuocHopId, @PathVariable Integer mucId,
            @RequestBody NghiSuCuocHopService.ChuyenTrangThai request, Authentication auth) {
        return nghiSu.chuyen(cuocHopId, mucId, nguoiDung.layNguoiDungId(auth), request);
    }
}
