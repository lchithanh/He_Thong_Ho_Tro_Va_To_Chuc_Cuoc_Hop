package com.example.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public final class TepPhatHanhResponses {
    private TepPhatHanhResponses() {
    }

    public record Tep(
            int phienBan,
            String tenTep,
            String sha256,
            String nguoiTai,
            LocalDateTime ngayTai) {
    }

    public record DanhSach(int phienBan, boolean duocTaiLen, List<Tep> tep, boolean khoDaCauHinh) {
    }
}
