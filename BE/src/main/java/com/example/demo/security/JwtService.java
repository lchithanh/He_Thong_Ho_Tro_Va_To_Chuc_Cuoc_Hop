package com.example.demo.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.example.demo.model.JwtModel.PhienJwt;

/** Tạo và đọc thông tin xác thực của phiên đăng nhập. Quyền theo cuộc họp do Service nghiệp vụ kiểm tra. */
@Service
public class JwtService {

    private final SecretKey secretKey;
    private final long expiration;

    public JwtService(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration}") long expiration) {

        this.secretKey = secret.isBlank()
                ? Jwts.SIG.HS256.key().build()
                : Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));

        this.expiration = expiration;
    }

    // Tạo JWT token
    public String generateToken(String username, String maVaiTro) {

        Date thoiDiemHienTai = new Date();
        Date expiryDate = new Date(thoiDiemHienTai.getTime() + expiration);

        return Jwts.builder()
                .subject(username)
                .claim("role", maVaiTro)
                .issuedAt(thoiDiemHienTai)
                .expiration(expiryDate)
                .signWith(secretKey)
                .compact();
    }

    public String extractRole(String token) {
        return extractClaims(token).get("role", String.class);
    }

    // Lấy tên đăng nhập từ token
    public String extractUsername(String token) {

        return extractClaims(token).getSubject();
    }

    /** Đọc thông tin phiên từ token trước khi đối chiếu với tài khoản. */
    public PhienJwt docPhien(String token) {
        Claims claims = extractClaims(token);
        if (claims.getSubject() == null
                || claims.getSubject().isBlank()
                || claims.getExpiration() == null) {
            throw new JwtException("JWT thiếu thông tin phiên");
        }
        return new PhienJwt(
                claims.getSubject(),
                claims.getExpiration().toInstant(),
                claims.get("role", String.class));
    }

    // Kiểm tra token hợp lệ và chưa hết hạn
    public boolean isTokenValid(String token, String username) {

        try {
            String tokenUsername = extractUsername(token);

            if (!tokenUsername.equals(username)) {
                return false;
            }
            Date hetHanLuc = extractClaims(token).getExpiration();
            return hetHanLuc.after(new Date());

        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    // Đọc thông tin trong token
    private Claims extractClaims(String token) {

        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
