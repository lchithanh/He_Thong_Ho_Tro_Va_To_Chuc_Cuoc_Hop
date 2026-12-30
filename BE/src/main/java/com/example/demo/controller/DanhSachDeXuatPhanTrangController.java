package com.example.demo.controller;

import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import java.util.List;
import com.example.demo.dto.response.DeXuatMenuResponse;
import com.example.demo.service.DeXuatCuocHopService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.dto.response.DeXuatCuocHopResponse;
import com.example.demo.dto.response.TrangDanhSachResponse;
import com.example.demo.service.DanhSachDeXuatPhanTrangService;
import com.example.demo.service.NguoiDungHienTaiService;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cuoc-hop/de-xuat")
public class DanhSachDeXuatPhanTrangController {
    private final DanhSachDeXuatPhanTrangService deXuat;
    private final DeXuatCuocHopService deXuatDayDu;
    private final NguoiDungHienTaiService hienTai;

    @GetMapping("/menu")
    public List<DeXuatMenuResponse> layMenu(Authentication auth) {
        return deXuatDayDu.layTomTatMenu(hienTai.layNguoiDungId(auth));
    }

    @GetMapping("/trang")
    public TrangDanhSachResponse<DeXuatCuocHopResponse> layTrang(Authentication auth,
            @RequestParam(defaultValue = "0") int trang, @RequestParam(defaultValue = "10") int coTrang,
            @RequestParam(defaultValue = "") String tuKhoa, @RequestParam(defaultValue = "") String phamVi,
            @RequestParam(defaultValue = "") String trangThai,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay, @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay) {
        return deXuat.layTrang(hienTai.layNguoiDungId(auth), trang, coTrang, tuKhoa, phamVi, trangThai, tuNgay, denNgay);
    }
}
