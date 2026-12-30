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
        boolean thuHoi,
        boolean guiLai,
        Boolean kemLienKet) {
    // Giao diện cũ chưa có trường này. Thiếu hoặc null nghĩa là không gửi liên kết.
    public PhanPhoiHoSoRequest {
        kemLienKet = Boolean.TRUE.equals(kemLienKet);
    }

    public PhanPhoiHoSoRequest(Set<String> nguoiNhan, boolean thongBao, boolean email, Set<String> tep,
                             int bb, int kl, Set<String> vanBan, boolean thuHoi, boolean guiLai) {
        this(nguoiNhan, thongBao, email, tep, bb, kl, vanBan, thuHoi, guiLai, false);
    }

    public PhanPhoiHoSoRequest(Set<String> nguoiNhan, boolean thongBao, boolean email, Set<String> tep,
                             int bb, int kl, Set<String> vanBan, boolean thuHoi) {
        this(nguoiNhan, thongBao, email, tep, bb, kl, vanBan, thuHoi, false);
    }
}
