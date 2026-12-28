package com.example.demo.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.NguoiDung;
import com.example.demo.repository.NguoiDungRepository;

import lombok.RequiredArgsConstructor;

/** Lấy danh tính từ phiên đăng nhập và kiểm tra tình trạng tài khoản trước khi xử lý. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NguoiDungHienTaiService {

    private final NguoiDungRepository nguoiDungRepository;

    public NguoiDung layTaiKhoanHoatDong(Integer nguoiDungId) {
        if (nguoiDungId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Bạn cần đăng nhập");
        }

        NguoiDung nguoiDung = nguoiDungRepository
                .findById(nguoiDungId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Không tìm thấy tài khoản"));

        if (!dangHoatDong(nguoiDung)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tài khoản không hoạt động");
        }

        return nguoiDung;
    }

    public Integer layNguoiDungId(Authentication authentication) {
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Bạn cần đăng nhập");
        }

        return layIdDangNhap(authentication);
    }

    static boolean dangHoatDong(NguoiDung nguoiDung) {
        return "HOAT_DONG".equals(nguoiDung.getTrangThai());
    }

    static boolean thuocPhongBan(NguoiDung nguoiDung, Integer phongBanId) {
        return phongBanId != null
                && nguoiDung.getPhongBan() != null
                && phongBanId.equals(nguoiDung.getPhongBan().getPhongBanId());
    }

    /** Đối chiếu người đứng đầu với đúng phòng ban mà tài khoản đang trực thuộc. */
    static boolean laTruongPhongCuaPhongBanMinh(NguoiDung nguoiDung) {
        return nguoiDung.getNguoiDungId() != null
                && nguoiDung.getPhongBan() != null
                && nguoiDung.getNguoiDungId().equals(nguoiDung.getPhongBan().getTruongPhongId());
    }

    private Integer layIdDangNhap(Authentication authentication) {
        NguoiDung nguoiDung =
                nguoiDungRepository.findByTenDangNhap(authentication.getName()).orElse(null);
        Integer ma = nguoiDung == null ? null : nguoiDung.getNguoiDungId();
        if (ma == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Không tìm thấy tài khoản");
        }
        return ma;
    }
}
