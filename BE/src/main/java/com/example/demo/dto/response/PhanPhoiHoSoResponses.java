package com.example.demo.dto.response;

import java.util.List;
import java.util.Map;
import java.util.Set;

public final class PhanPhoiHoSoResponses {
    private PhanPhoiHoSoResponses() {}

    public record TienDoVanBan(String loai, String trangThai, int ban, int daCap, int tong, boolean pdf,
                         String dieuChinh) {}
    public record TienDoHoSo(int id, String tieuDe, boolean chuTri, List<TienDoVanBan> vanBan) {}

    public record NguoiNhan(String ma, String ten, boolean khach, boolean coEmail, Set<String> tep,
                             Set<String> daCap) {}

    public record LanCap(String ngayCap, String email, String dot) {}

    public record TheoDoi(Map<String, LanCap> daCap, Set<Integer> lanTruoc) {}

    public record TuyChon(List<NguoiNhan> danhSach, int banBienBan, int banKetLuan,
                          String loiEmail, String lienKet, String congKhach, Set<String> daDu,
                          Map<String, TheoDoi> theoDoi, Set<String> pdf) {}

    public record KetQua(int soThongBao, int soEmail, List<String> guiLoi) {}
}
