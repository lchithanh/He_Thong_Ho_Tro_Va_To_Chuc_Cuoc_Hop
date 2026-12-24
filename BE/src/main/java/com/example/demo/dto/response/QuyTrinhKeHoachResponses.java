package com.example.demo.dto.response;

import java.util.List;

public final class QuyTrinhKeHoachResponses {
    private QuyTrinhKeHoachResponses() {
    }

    public record ChuanBiTrinh(
            Integer yeuCauTruocId,
            String trangThaiLanTrinh,
            Integer lichHopId,
            List<Integer> taiLieuIds) {
    }
}
