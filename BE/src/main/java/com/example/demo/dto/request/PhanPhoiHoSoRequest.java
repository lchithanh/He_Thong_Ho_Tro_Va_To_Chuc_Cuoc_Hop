package com.example.demo.dto.request;

import java.util.Set;

public record PhanPhoiHoSoRequest(
        Set<String> nguoiNhan,
        boolean thongBao,
        boolean email,
        Set<String> tep,
        int banBienBan,
        int banKetLuan,
        Set<String> vanBan,
        boolean thuHoi) {
}
