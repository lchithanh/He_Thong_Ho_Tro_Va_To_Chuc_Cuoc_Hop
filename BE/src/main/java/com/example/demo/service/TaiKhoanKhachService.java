package com.example.demo.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.repository.TaiKhoanKhachRepository;

import lombok.RequiredArgsConstructor;

/** Quản lý tài khoản tạm và xác thực khách khi đăng nhập cổng khách. */
@Service
@RequiredArgsConstructor
public class TaiKhoanKhachService {
    private final TaiKhoanKhachRepository repo;
    private final PasswordEncoder encoder;
    private static final SecureRandom RNG = new SecureRandom();

    private static String random(int size) {
        byte[] b = new byte[size];
        RNG.nextBytes(b);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }

    private static String hash(String text) {
        try {
            return HexFormat.of()
                    .formatHex(
                            MessageDigest.getInstance("SHA-256")
                                    .digest(text.getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    // Caller holds the invitation transaction. Never rotate a permanent password on re-invite.
    String capTam(String email) {
        TaiKhoanKhachRepository.Credential c = repo.lock(email).orElseThrow();
        if (c.password() != null && c.temporary() == null) {
            return null;
        }
        String pass = random(15);
        repo.capTam(encoder.encode(pass), c.id());
        return pass;
    }

    public record KetQua(String phien, boolean doiMatKhau) {
    }

    static ResponseStatusException tuChoi() {
        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Thông tin không hợp lệ hoặc đã hết hạn. Hãy đăng nhập lại.");
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public KetQua dangNhap(String email, String pass, String moi) {
        if (email == null
                || email.length() > 190
                || pass == null
                || pass.isBlank()
                || pass.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw tuChoi();
        }
        TaiKhoanKhachRepository.Credential c = repo.lock(email).orElseThrow(TaiKhoanKhachService::tuChoi);
        LocalDateTime now = LocalDateTime.now();
        if (c.password() == null
                || c.locked() != null && c.locked().isAfter(now)
                || c.temporary() != null && !c.temporary().isAfter(now)) {
            throw tuChoi();
        }
        if (!encoder.matches(pass, c.password())) {
            repo.sai(c.id());
            throw tuChoi();
        }
        if (c.temporary() != null) {
            if (moi == null) {
                return new KetQua(null, true);
            }
            if (moi.isBlank()
                    || moi.length() < 12
                    || moi.getBytes(StandardCharsets.UTF_8).length > 72
                    || moi.equals(pass)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Chọn mật khẩu khác, tối thiểu 12 ký tự và tối đa 72 byte.");
            }
            repo.doi(encoder.encode(moi), c.id());
        }
        String key = random(32);
        repo.taoPhien(hash(key), c.id());
        return new KetQua(key, false);
    }

    public java.util.function.BooleanSupplier kiemTraKenh(String token, int id) {
        String digest = hash(token);
        return () -> dungChuPhien(digest, id);
    }

    public int chuPhien(String token) {
        if (token == null || !token.matches("[A-Za-z0-9_-]{43}")) {
            throw tuChoi();
        }
        return repo.chuPhien(hash(token)).orElseThrow(TaiKhoanKhachService::tuChoi);
    }

    public void dangXuat(String token) {
        repo.xoa(hash(token));
    }

    private boolean dungChuPhien(String digest, int id) {
        Integer ma = repo.chuPhien(digest).orElse(null);
        return ma != null && (ma == id);
    }
}
