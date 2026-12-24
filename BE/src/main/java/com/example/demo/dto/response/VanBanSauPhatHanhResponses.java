package com.example.demo.dto.response;

public final class VanBanSauPhatHanhResponses {
    private VanBanSauPhatHanhResponses() {
    }

    public record Moc(
            String maMoc,
            String trangThai,
            int phienBan,
            String thaoTac,
            String lyDo,
            String tieuDe,
            String noiDung,
            String yKien,
            Integer nguoiId,
            String hoTen,
            String thoiDiem,
            com.example.demo.service.LichSuVanBanPhatHanh.Tep tep) {
    }

    public record KetQua(Moc moc, com.example.demo.service.LichSuVanBanPhatHanh.HieuLuc hieuLuc) {
    }

    public record Quyen(boolean dieuChinh, boolean deNghi) {
    }
}
