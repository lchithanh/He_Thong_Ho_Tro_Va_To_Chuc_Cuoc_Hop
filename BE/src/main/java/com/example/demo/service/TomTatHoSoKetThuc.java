package com.example.demo.service;

import org.springframework.stereotype.Service;

import com.example.demo.dto.response.TomTatHoSoKetThucResponses.SoLieu;
import com.example.demo.repository.TomTatHoSoKetThucRepository;

/** Chỉ trả số liệu tổng hợp cho người điều hành, giữ riêng nội dung ghi chú và phiếu kín. */
@Service
public class TomTatHoSoKetThuc {
    private final TomTatHoSoKetThucRepository truyVanTomTatHoSoKetThuc;

    public TomTatHoSoKetThuc(TomTatHoSoKetThucRepository truyVanTomTatHoSoKetThuc) {
        this.truyVanTomTatHoSoKetThuc = truyVanTomTatHoSoKetThuc;
    }

    /** Tổng hợp tình trạng hồ sơ sau khi kết thúc cuộc họp. */
    public SoLieu lay(int hop) {
        return truyVanTomTatHoSoKetThuc.laySoLieu(hop);
    }
}
