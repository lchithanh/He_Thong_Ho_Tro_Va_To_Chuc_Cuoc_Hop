package com.example.demo.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.*;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

import lombok.RequiredArgsConstructor;

/** Kiểm tra dữ liệu kế hoạch và khóa hồ sơ liên quan trước khi xử lý yêu cầu duyệt. */
@Service
@RequiredArgsConstructor
public class HoSoPheDuyetKeHoachService {
    private final CuocHopRepository cuocHopRepository;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;

    void kiemTraDuLieuKeHoach(CuocHop cuocHop) {
        if (cuocHop.getTieuDe() == null
                || cuocHop.getTieuDe().isBlank()
                || cuocHop.getTieuDe().trim().length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Tiêu đề phải có từ 1 đến 255 ký tự");
        }
        if (cuocHop.getLoaiHinh() == null
                || !java.util.Set.of("TRUC_TIEP", "TRUC_TUYEN").contains(cuocHop.getLoaiHinh())) {
            throw loi(HttpStatus.BAD_REQUEST, "Loại hình cuộc họp không hợp lệ");
        }
        if (ThaoTacCuocHop.laCuocHopNoiBo(cuocHop) && cuocHop.getPhongBanChuTri() == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Họp nội bộ phải có phòng ban chủ trì");
        }
    }

    LichHop lichHienHanhSauDuyet(CuocHop cuocHop, YeuCauPheDuyet lanDaDuyet) {
        return lanDaDuyet == null ? null : ThaoTacCuocHop.lichHienHanh(cuocHop);
    }

    CuocHop timVaKhoaCuocHop(Integer id) {
        if (id == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp");
        }
        return cuocHopRepository
                .findByIdForUpdate(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
    }

    /** Khóa yêu cầu khi xử lý để tránh hai quyết định đồng thời trên cùng hồ sơ. */
    YeuCauPheDuyet timVaKhoaYeuCau(CuocHop cuocHop, Integer id) {
        if (id == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã yêu cầu phê duyệt");
        }
        YeuCauPheDuyet yeuCauPheDuyet = yeuCauPheDuyetRepository.findByIdForUpdate(id).orElse(null);
        if (yeuCauPheDuyet == null
                || yeuCauPheDuyet.getLoaiYeuCau() != LoaiYeuCau.KE_HOACH_CUOC_HOP
                || !cuocHop.getCuocHopId().equals(yeuCauPheDuyet.getCuocHop().getCuocHopId())) {
            throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu của cuộc họp");
        }
        if (yeuCauPheDuyet.getTrangThai() != TrangThai.CHO_DUYET
                || ThaoTacCuocHop.daBatDau(cuocHop)
                || ThaoTacCuocHop.daKetThuc(cuocHop)
                || !"DANG_CHUAN_BI".equals(cuocHop.getTrangThai())) {
            throw loi(HttpStatus.CONFLICT, "Yêu cầu không còn chờ xử lý");
        }
        YeuCauPheDuyet moiNhat = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHop.getCuocHopId());
        if (moiNhat == null || !id.equals(moiNhat.getYeuCauPheDuyetId())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ xử lý lần trình mới nhất");
        }
        return yeuCauPheDuyet;
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
