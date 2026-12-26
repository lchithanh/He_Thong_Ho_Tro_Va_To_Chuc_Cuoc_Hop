package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.dto.response.LichHopResponses.PhanHoiDoiLich;
import com.example.demo.dto.response.LichHopResponses.TienDoDoiLich;
import com.example.demo.repository.PhanHoiDoiLichRepository;
import com.example.demo.repository.projection.PhanHoiDoiLichProjection.NguoiNhanDoiLich;

import lombok.RequiredArgsConstructor;

/** Quản lý phản hồi dời lịch. Nơi gọi chịu trách nhiệm kiểm tra quyền và mở giao dịch. */
@Service
@RequiredArgsConstructor
public class PhanHoiDoiLichService {
    private final PhanHoiDoiLichRepository truyVanPhanHoiDoiLich;

    /** Xác định người cần phản hồi và người chỉ nhận thông báo cho lần dời lịch này. */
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

    /** Cập nhật lời mời nội bộ và khách ngoài, đồng thời xóa kết quả điểm danh trước lịch mới. */
    void dongBoLoiMoiSauKhiDoiLich(Integer cuocHopId, Integer lichHopId) {
        truyVanPhanHoiDoiLich.dongBoThanhVien(cuocHopId, lichHopId);
        truyVanPhanHoiDoiLich.dongBoKhach(cuocHopId, lichHopId);
        // Lịch mới phải điểm danh lại, không dùng điểm danh chuẩn bị của lịch cũ.
        truyVanPhanHoiDoiLich.datLaiThanhVien(cuocHopId);
        truyVanPhanHoiDoiLich.datLaiKhach(cuocHopId);
    }

}
