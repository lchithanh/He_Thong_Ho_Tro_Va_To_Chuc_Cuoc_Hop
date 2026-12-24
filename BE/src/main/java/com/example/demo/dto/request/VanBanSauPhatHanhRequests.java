package com.example.demo.dto.request;

public final class VanBanSauPhatHanhRequests {
    private VanBanSauPhatHanhRequests() {
    }

    public record Lenh(
            String hanhDong,
            String maMoc,
            Integer phienBan,
            String thaoTac,
            String lyDo,
            String tieuDe,
            String noiDung) {
    }

    public record DeNghi(String thaoTac, String lyDo, Integer phienBan) {
    }

    public record YeuCau(
            String thaoTac,
            String lyDo,
            String tieuDe,
            String noiDung,
            Integer phienBan) {
    }
}
