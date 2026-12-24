package com.example.demo.dto.response;

import java.util.List;

public final class TroLyVanBanResponses {
    private TroLyVanBanResponses() {
    }

    public record GoiY(
            String cheDo,
            String noiDung,
            List<String> nguon,
            String canhBao,
            String maNguon,
            boolean aiSanSang,
            String bienBanThamChieu,
            String dichVu,
            List<LichSuTroLyResponses.Lan> lichSu) {
    }
}
