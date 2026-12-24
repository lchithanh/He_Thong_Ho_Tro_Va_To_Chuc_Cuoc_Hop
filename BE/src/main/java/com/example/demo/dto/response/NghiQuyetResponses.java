package com.example.demo.dto.response;

import java.time.LocalDateTime;

public final class NghiQuyetResponses {
    private NghiQuyetResponses() {
    }

    public record Muc(
            Integer nghiQuyetId,
            Integer nghiQuyetChaId,
            int cap,
            String tieuDe,
            String noiDung,
            String trangThai,
            String lyDo,
            Integer taiLieuId,
            LocalDateTime ngayCongBo,
            boolean coTheXoa) {
    }

    public record CuocHopCoNghiQuyet(Integer cuocHopId, String tieuDe) {
    }
}
