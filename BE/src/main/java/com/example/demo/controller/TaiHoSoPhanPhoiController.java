package com.example.demo.controller;

import com.example.demo.service.DiemDanhPhanPhoiService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class TaiHoSoPhanPhoiController {
    private final DiemDanhPhanPhoiService phanPhoi;
    private final NguoiDungHienTaiService hienTai;

    @GetMapping("/api/cuoc-hop/{id}/ho-so-phong-hop/phan-phoi/diem-danh")
    public ResponseEntity<byte[]> diemDanh(@PathVariable Integer id, Authentication auth) {
        byte[] excel = phanPhoi.choThanhVien(id, hienTai.layNguoiDungId(auth));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(excel);
    }

    @GetMapping("/api/loi-moi-khach/ho-so-zip")
    public ResponseEntity<byte[]> zipKhach(@RequestHeader("X-Ma-Loi-Moi") String maMoi) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .contentType(MediaType.parseMediaType("application/zip"))
                .body(phanPhoi.zipChoKhach(maMoi));
    }
}
