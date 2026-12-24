package com.example.demo.controller;

import com.example.demo.dto.response.DoiSoatKhoTepResponses;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.example.demo.service.DoiSoatKhoTepService;
import com.example.demo.service.NguoiDungHienTaiService;
import com.example.demo.service.PhanQuyenCuocHopService;

import lombok.RequiredArgsConstructor;

/** API quản trị chạy đối soát kho tệp ở chế độ chỉ đọc. */
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/kho-tep")
public class DoiSoatKhoTepController {
    private final DoiSoatKhoTepService doiSoatService;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhanQuyenCuocHopService phanQuyenService;

    @GetMapping("/doi-soat")
    public DoiSoatKhoTepResponses.BaoCaoDoiSoat doiSoat(Authentication authentication) {
        Integer nguoiDungId = nguoiDungHienTaiService.layNguoiDungId(authentication);
        if (!phanQuyenService.coVaiTro(nguoiDungId, "ADMIN")) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ quản trị viên được phép đối soát kho tệp.");
        }
        return doiSoatService.doiSoat();
    }
}
