package com.example.demo.dto.response;

import java.util.List;

public final class GiaHanCuocHopResponses {
    private GiaHanCuocHopResponses() {
    }

    public record Lan(
            String ketThucCu,
            String ketThucMoi,
            String lyDo,
            String thoiDiem,
            String nguoiThucHien) {
    }

    public record DuLieu(
            String ketThucKeHoach,
            String ketThucHienHanh,
            String thoiDiemMayChu,
            boolean coTheGiaHan,
            List<Lan> lichSu) {
    }
}
