package com.example.demo.ai.dto.response;

import java.util.List;

public final class AiSoanThaoBienBanResponses {
    private AiSoanThaoBienBanResponses() {
    }

    public record Nguon(
            int soGhiChu,
            int soPhienAm,
            int soKetQuaBQBC,
            int tongKyTu,
            List<String> maNguon) {
    }

    public record DuThao(
            int ketQuaAiId,
            String model,
            String noiDung,
            Nguon nguon,
            String trangThai,
            String cheDo,
            boolean taiSuDung,
            String canhBao) {
        public DuThao(
                int ketQuaAiId,
                String model,
                String noiDung,
                Nguon nguon,
                String trangThai,
                String cheDo,
                boolean taiSuDung) {
            this(ketQuaAiId, model, noiDung, nguon, trangThai, cheDo, taiSuDung, null);
        }
    }
}
