package com.example.demo.controller;

import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.dto.response.HoSoSauHopResponse;
import com.example.demo.dto.response.TrangDanhSachResponse;
import com.example.demo.service.DanhSachHoSoSauHopService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cuoc-hop/ho-so-sau-hop")
public class DanhSachHoSoSauHopController {
    private final DanhSachHoSoSauHopService hoSo;
    private final NguoiDungHienTaiService hienTai;

    @GetMapping
    public TrangDanhSachResponse<HoSoSauHopResponse> layTrang(Authentication auth,
            @RequestParam(defaultValue = "0") int trang, @RequestParam(defaultValue = "10") int coTrang,
            @RequestParam(defaultValue = "") String tuKhoa, @RequestParam(defaultValue = "") String loc,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay, @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay) {
        return hoSo.layTrang(hienTai.layNguoiDungId(auth), trang, coTrang, tuKhoa, loc, tuNgay, denNgay);
    }

    @GetMapping("/{id}")
    public HoSoSauHopResponse chiTiet(Authentication auth, @PathVariable int id) {
        return hoSo.chiTiet(hienTai.layNguoiDungId(auth), id);
    }
}
