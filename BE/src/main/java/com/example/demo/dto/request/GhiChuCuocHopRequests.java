package com.example.demo.dto.request;

import com.example.demo.dto.response.GhiChuCuocHopResponses.NguonAi;
import java.util.List;

public final class GhiChuCuocHopRequests {
    private GhiChuCuocHopRequests() {
    }

    public record LuuGhiChu(
            String chuDe,
            String nguoiPhatBieu,
            String yKienChinh,
            String noiDungChot,
            Integer phienBan,
            List<NguonAi> nguonAi) {
        public LuuGhiChu(String chuDe, String nguoi, String yKien, String chot, Integer version) {
            this(chuDe, nguoi, yKien, chot, version, null);
        }
    }
}
