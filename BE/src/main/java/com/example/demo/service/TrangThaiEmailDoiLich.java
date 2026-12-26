package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.example.demo.dto.response.TrangThaiEmailDoiLichResponses.KetQua;
import com.example.demo.model.TrangThaiEmailDoiLichModel.LanGui;
import com.example.demo.repository.LichSuGuiThongBaoRepository;
import com.example.demo.repository.TrangThaiEmailDoiLichRepository;

import lombok.RequiredArgsConstructor;

/** Theo dõi từng lần gửi thư dời lịch để phân biệt yêu cầu còn hiệu lực với yêu cầu cũ. */
@Service
@RequiredArgsConstructor
public class TrangThaiEmailDoiLich {
    private final TrangThaiEmailDoiLichRepository truyVanTrangThaiEmailDoiLich;
    private final LichSuGuiThongBaoRepository lichSuGuiThongBaoRepository;
    private final ApplicationEventPublisher suKien;

    void xepGui(
            int lichHopId,
            String loai,
            int nguoiNhanId,
            String diaChi,
            String chuDe,
            String noiDung,
            boolean guiLai) {
        if (diaChi == null
                || diaChi.isBlank()
                || diaChi.strip().toLowerCase(Locale.ROOT).endsWith(".invalid")) {
            return;
        }

        LocalDateTime hienTai = LocalDateTime.now();
        int soDong = guiLai
                ? truyVanTrangThaiEmailDoiLich
                        .xepGuiLai(lichHopId, loai, nguoiNhanId, hienTai, hienTai.minusMinutes(5))
                : truyVanTrangThaiEmailDoiLich.xepGui(lichHopId, loai, nguoiNhanId, hienTai);
        if (soDong == 0) {
            return;
        }

        int lanGui = truyVanTrangThaiEmailDoiLich.layLanGui(lichHopId, loai, nguoiNhanId);
        suKien
                .publishEvent(
                        new EmailCanGui(
                                lichHopId,
                                List.of(diaChi.strip()),
                                chuDe,
                                noiDung,
                                null,
                                new LanGui(lichHopId, loai, nguoiNhanId, lanGui)));
    }

    /** Kiểm tra lần gửi còn hiệu lực trước khi xử lý thông báo dời lịch. */
    boolean conHieuLuc(LanGui muc) {
        return lichSuGuiThongBaoRepository
                .conHieuLuc(muc.lichHopId(), muc.loai(), muc.nguoiNhanId(), muc.lanGui());
    }

    void ghiKetQua(LanGui muc, boolean thanhCong) {
        if (muc == null) {
            return;
        }
        truyVanTrangThaiEmailDoiLich
                .ghiKetQua(
                        thanhCong ? "DA_GUI" : "LOI",
                        LocalDateTime.now(),
                        muc.lichHopId(),
                        muc.loai(),
                        muc.nguoiNhanId(),
                        muc.lanGui());
    }

    List<KetQua> layKetQua(int lichHopId) {
        return truyVanTrangThaiEmailDoiLich
                .layKetQua(lichHopId, LocalDateTime.now().minusMinutes(5));
    }
}
