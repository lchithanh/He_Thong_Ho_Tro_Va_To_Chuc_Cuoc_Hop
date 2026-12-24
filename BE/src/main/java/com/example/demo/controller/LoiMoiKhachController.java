package com.example.demo.controller;

import com.example.demo.dto.response.KhachNgoaiCuocHopResponses;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.service.KhachNgoaiCuocHopService;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.LoiMoiKhach;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/loi-moi-khach")
@RequiredArgsConstructor
public class LoiMoiKhachController {
    private final KhachNgoaiCuocHopService khachNgoai;

    private final com.example.demo.service.TaiKhoanKhachService taiKhoan;

    public record DangNhap(String email, String matKhau, String matKhauMoi) {
    }

    public record PhanHoi(
            Boolean thamDu,
            Integer lichHopId,
            Boolean nhanDoiLich,
            String trangThaiCu) {
    }

    @PostMapping("/dang-nhap")
    public ResponseEntity<?> dangNhap(@RequestBody DangNhap form) {
        return ResponseEntity
                .ok()
                .cacheControl(CacheControl.noStore())
                .body(taiKhoan.dangNhap(form.email(), form.matKhau(), form.matKhauMoi()));
    }

    private final com.example.demo.service.DongBoKhach dongBo;

    @GetMapping(value = "/cap-nhat", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public org.springframework.web.servlet.mvc.method.annotation.SseEmitter capNhat(
            @RequestHeader("X-Ma-Loi-Moi") String token) {
        return dongBo.theoDoi(token);
    }

    @GetMapping("/danh-sach")
    public ResponseEntity<?> danhSach(@RequestHeader("X-Ma-Loi-Moi") String token) {
        return ResponseEntity
                .ok()
                .cacheControl(CacheControl.noStore())
                .body(khachNgoai.danhSachCuaToi(token));
    }

    @PostMapping("/dang-xuat")
    public void dangXuat(@RequestHeader("X-Ma-Loi-Moi") String token) {
        taiKhoan.dangXuat(token);
    }

    @GetMapping
    public ResponseEntity<LoiMoiKhach> xem(
            @RequestHeader(value = "X-Ma-Loi-Moi", required = false) String ma) {
        return ResponseEntity
                .ok()
                .cacheControl(CacheControl.noStore())
                .body(khachNgoai.xemLoiMoi(ma));
    }

    @GetMapping("/tai-lieu/{taiLieuId}")
    public ResponseEntity<byte[]> taiTaiLieu(
            @RequestHeader(value = "X-Ma-Loi-Moi", required = false) String ma,
            @PathVariable Integer taiLieuId) {
        return traTep(khachNgoai.taiTaiLieu(ma, taiLieuId));
    }

    @GetMapping("/giay-moi")
    public ResponseEntity<byte[]> taiGiayMoi(
            @RequestHeader(value = "X-Ma-Loi-Moi", required = false) String ma) {
        return traTep(khachNgoai.taiGiayMoi(ma));
    }

    private ResponseEntity<byte[]> traTep(KhachNgoaiCuocHopResponses.TepCongBo tep) {
        return ResponseEntity
                .ok()
                .cacheControl(CacheControl.noStore())
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.parseMediaType(tep.kieuTep()))
                .body(tep.noiDung());
    }

    @PostMapping("/phan-hoi")
    public ResponseEntity<LoiMoiKhach> phanHoi(
            @RequestHeader(value = "X-Ma-Loi-Moi", required = false) String ma,
            @RequestBody PhanHoi phanHoi) {
        if (phanHoi.thamDu() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chọn tham dự hoặc từ chối");
        }
        return ResponseEntity
                .ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        phanHoi.lichHopId() == null
                                ? khachNgoai
                                        .phanHoi(
                                                ma,
                                                phanHoi.thamDu(),
                                                Boolean.TRUE.equals(phanHoi.nhanDoiLich()),
                                                phanHoi.trangThaiCu())
                                : khachNgoai
                                        .phanHoiLichMoi(ma, phanHoi.lichHopId(), phanHoi.thamDu()));
    }
}
