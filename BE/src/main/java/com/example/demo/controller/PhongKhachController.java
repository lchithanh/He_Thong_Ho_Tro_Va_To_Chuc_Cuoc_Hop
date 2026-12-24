package com.example.demo.controller;

import com.example.demo.service.NguoiDungHienTaiService;
import com.example.demo.service.PhongKhachService;
import com.example.demo.service.PhongKhachService.Lenh;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class PhongKhachController {
    private final PhongKhachService phong;
    private final NguoiDungHienTaiService nguoi;

    @GetMapping("/api/loi-moi-khach/phong")
    public ResponseEntity<PhongKhachService.Phong> xem(@RequestHeader("X-Ma-Loi-Moi") String ma) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(phong.xem(ma));
    }

    @PostMapping("/api/loi-moi-khach/phong")
    public void gui(@RequestHeader("X-Ma-Loi-Moi") String ma, @RequestBody Lenh lenh) {
        phong.gui(ma, lenh);
    }

    @GetMapping("/api/loi-moi-khach/pdf/{loai}/{ban}")
    public ResponseEntity<byte[]> pdf(
            @RequestHeader("X-Ma-Loi-Moi") String ma,
            @PathVariable String loai,
            @PathVariable int ban) {
        return ResponseEntity
                .ok()
                .cacheControl(CacheControl.noStore())
                .contentType(MediaType.APPLICATION_PDF)
                .header("X-Content-Type-Options", "nosniff")
                .body(phong.tai(ma, loai, ban));
    }

    @GetMapping("/api/cuoc-hop/{hop}/phong-khach")
    public PhongKhachService.QuanLy quanLy(
            @PathVariable int hop,
            Authentication auth,
            @RequestParam(required = false) String loai,
            @RequestParam(required = false) Integer ban) {
        return phong.quanLy(hop, nguoi.layNguoiDungId(auth), loai, ban);
    }

    @PostMapping("/api/cuoc-hop/{hop}/phong-khach/{id}")
    public void xuLy(
            @PathVariable int hop,
            @PathVariable int id,
            Authentication auth,
            @RequestBody Lenh lenh) {
        phong.xuLy(hop, id, nguoi.layNguoiDungId(auth), lenh);
    }
}
