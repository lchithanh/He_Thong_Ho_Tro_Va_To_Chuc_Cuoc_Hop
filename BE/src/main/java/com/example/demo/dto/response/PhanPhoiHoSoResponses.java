package com.example.demo.dto.response;

import java.util.List;
import java.util.Set;

public final class PhanPhoiHoSoResponses {
    private PhanPhoiHoSoResponses() {}

    public record NguoiNhan(String ma, String ten, boolean khach, boolean coEmail, Set<String> tep,
                             Set<String> daCap) {}

    public record TuyChon(List<NguoiNhan> danhSach, int banBienBan, int banKetLuan,
                          String loiEmail, String lienKet, String congKhach) {}

    public record KetQua(int soThongBao, int soEmail, List<String> guiLoi) {}
}
