package com.example.demo.service;

import com.example.demo.dto.response.TomTatHoSoKetThucResponses.SoLieu;

import com.example.demo.repository.TomTatHoSoKetThucRepository;
import org.springframework.stereotype.Service;

/** Chỉ trả số liệu tổng hợp cho người điều hành, giữ riêng nội dung ghi chú và phiếu kín. */
@Service
public class TomTatHoSoKetThuc {
    private final TomTatHoSoKetThucRepository truyVanTomTatHoSoKetThuc;

    public TomTatHoSoKetThuc(TomTatHoSoKetThucRepository truyVanTomTatHoSoKetThuc) {
        this.truyVanTomTatHoSoKetThuc = truyVanTomTatHoSoKetThuc;
    }

    public SoLieu lay(int hop) {
        return truyVanTomTatHoSoKetThuc.laySoLieu(hop);
    }
}
