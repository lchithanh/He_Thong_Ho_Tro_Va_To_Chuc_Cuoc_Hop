package com.example.demo.model;

public final class PhanCongXuLyKeHoachModel {
    private PhanCongXuLyKeHoachModel() {
    }

    public record TrangThaiVanBan(String bienBan, String ketLuan) {
        public boolean daHoanTat() {
            return "DA_PHAT_HANH".equals(bienBan) && "DA_PHAT_HANH".equals(ketLuan);
        }
    }
}
