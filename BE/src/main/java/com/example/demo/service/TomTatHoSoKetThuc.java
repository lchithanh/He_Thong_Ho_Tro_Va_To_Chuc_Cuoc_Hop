package com.example.demo.service;

import com.example.demo.dto.response.TomTatHoSoKetThucResponses.SoLieu;

import com.example.demo.repository.TomTatHoSoKetThucRepository;
import org.springframework.stereotype.Service;

/** Aggregate only: no note text or private ballot is exposed to the meeting operator. */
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
