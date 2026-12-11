package com.example.demo.ai.dto;

import java.time.LocalDateTime;
import java.util.List;
import com.example.demo.service.GoiYKetQuaBienBanService.GoiY;

/** Internal snapshot, not a payload to send directly to an AI provider. */
public record AiNguCanhCuocHop(int cuocHopId, String tieuDe, String trangThai,
        LocalDateTime batDauThucTe, LocalDateTime ketThucThucTe,
        Integer tongMoiKhiBatDau, Integer coMatKhiBatDau,
        int tongMoiHienTai, int coMatHienTai, int khachNgoai,
        int khachNgoaiCoMat, List<GoiY> ketQuaDaChot) {}
