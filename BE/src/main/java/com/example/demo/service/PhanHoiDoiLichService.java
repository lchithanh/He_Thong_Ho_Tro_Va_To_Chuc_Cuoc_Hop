package com.example.demo.service;

import com.example.demo.repository.projection.PhanHoiDoiLichProjection.NguoiNhanDoiLich;

import java.util.List;
import com.example.demo.repository.PhanHoiDoiLichRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import com.example.demo.dto.response.LichHopResponses.PhanHoiDoiLich;
import com.example.demo.dto.response.LichHopResponses.TienDoDoiLich;

/** Data operations for rescheduling; the caller owns permission checks and the transaction. */
@Service
@RequiredArgsConstructor
public class PhanHoiDoiLichService {
    private final PhanHoiDoiLichRepository truyVanPhanHoiDoiLich;

    List<NguoiNhanDoiLich> taoDanhSach(
            Integer lichHopId,
            Integer cuocHopId,
            Integer nguoiDungId,
            boolean chiThongBao) {
        truyVanPhanHoiDoiLich.themThanhVien(lichHopId, cuocHopId, nguoiDungId, chiThongBao);
        truyVanPhanHoiDoiLich.themKhach(lichHopId, cuocHopId);
        return truyVanPhanHoiDoiLich.layNguoiNhan(lichHopId);
    }

    List<NguoiNhanDoiLich> layNguoiNhanEmail(Integer lichHopId) {
        return truyVanPhanHoiDoiLich.layNguoiNhanEmail(lichHopId);
    }

    int ghiPhanHoi(Integer lichHopId, Integer nguoiDungId, boolean dongY) {
        return truyVanPhanHoiDoiLich.ghiPhanHoi(dongY, lichHopId, nguoiDungId);
    }

    List<PhanHoiDoiLich> layPhanHoiBatBuoc(Integer lichHopId) {
        return truyVanPhanHoiDoiLich.layPhanHoiBatBuoc(lichHopId);
    }

    List<PhanHoiDoiLich> layNguoiChiThongBao(Integer lichHopId) {
        return truyVanPhanHoiDoiLich.layNguoiChiThongBao(lichHopId);
    }

    TienDoDoiLich demPhanHoiDoiLich(Integer lichHopId) {
        return truyVanPhanHoiDoiLich.demPhanHoiDoiLich(lichHopId);
    }

    void dongBoLoiMoiSauKhiDoiLich(Integer cuocHopId, Integer lichHopId) {
        truyVanPhanHoiDoiLich.dongBoThanhVien(cuocHopId, lichHopId);
        truyVanPhanHoiDoiLich.dongBoKhach(cuocHopId, lichHopId);
        // Lịch mới phải điểm danh lại, không dùng điểm danh chuẩn bị của lịch cũ.
        truyVanPhanHoiDoiLich.datLaiThanhVien(cuocHopId);
        truyVanPhanHoiDoiLich.datLaiKhach(cuocHopId);
    }

}
