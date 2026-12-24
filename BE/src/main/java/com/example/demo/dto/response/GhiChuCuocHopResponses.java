package com.example.demo.dto.response;

import java.util.List;

public final class GhiChuCuocHopResponses {
    private GhiChuCuocHopResponses() {
    }

    public record GhiChu(
            Integer ghiChuId,
            String chuDe,
            String nguoiPhatBieu,
            String yKienChinh,
            String noiDungChot,
            int phienBan,
            List<NguonAi> nguonAi) {
        public GhiChu(
                Integer id,
                String chuDe,
                String nguoi,
                String yKien,
                String chot,
                int version) {
            this(id, chuDe, nguoi, yKien, chot, version, List.of());
        }
    }

    public record NguonAi(Integer phienAmId, Integer phienBan, Integer ketQuaAiId, String loai) {
    }

    public record DuLieuBanNhap(String noiDungGoc, String noiDungChinhThuc) {
    }
}
