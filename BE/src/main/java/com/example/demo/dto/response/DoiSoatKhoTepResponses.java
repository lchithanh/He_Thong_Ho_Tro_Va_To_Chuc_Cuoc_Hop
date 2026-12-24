package com.example.demo.dto.response;

import java.util.List;
import java.util.Map;

public final class DoiSoatKhoTepResponses {
    private DoiSoatKhoTepResponses() {
    }

    public record MucDoiSoat(
            Integer taiLieuId,
            Integer cuocHopId,
            String loaiTaiLieu,
            String tenFile,
            String duongDanLuu,
            Long kichThuocDatabase,
            Long kichThuocThucTe,
            String maVanDe,
            String moTa) {
    }

    public record BaoCaoDoiSoat(
            long tongSoBanGhi,
            long hopLe,
            long canKiemTra,
            Map<String, Long> thongKeVanDe,
            List<MucDoiSoat> chiTiet,
            boolean chiDoc) {
    }
}
