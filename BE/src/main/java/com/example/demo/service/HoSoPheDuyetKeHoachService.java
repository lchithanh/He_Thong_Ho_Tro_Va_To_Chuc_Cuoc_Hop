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

@Service
@RequiredArgsConstructor
public class HoSoPheDuyetKeHoachService {
    private final CuocHopRepository cuocHopRepository;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;

    void kiemTraDuLieuKeHoach(CuocHop ch) {
        if (ch.getTieuDe() == null
                || ch.getTieuDe().isBlank()
                || ch.getTieuDe().trim().length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Tiêu đề phải có từ 1 đến 255 ký tự");
        }
        if (ch.getLoaiHinh() == null
                || !java.util.Set.of("TRUC_TIEP", "TRUC_TUYEN").contains(ch.getLoaiHinh())) {
            throw loi(HttpStatus.BAD_REQUEST, "Loại hình cuộc họp không hợp lệ");
        }
        if (ThaoTacCuocHop.laCuocHopNoiBo(ch) && ch.getPhongBanChuTri() == null) {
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

    YeuCauPheDuyet timVaKhoaYeuCau(CuocHop ch, Integer id) {
        if (id == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã yêu cầu phê duyệt");
        }
        YeuCauPheDuyet yc = yeuCauPheDuyetRepository.findByIdForUpdate(id).orElse(null);
        if (yc == null
                || yc.getLoaiYeuCau() != LoaiYeuCau.KE_HOACH_CUOC_HOP
                || !ch.getCuocHopId().equals(yc.getCuocHop().getCuocHopId())) {
            throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu của cuộc họp");
        }
        if (yc.getTrangThai() != TrangThai.CHO_DUYET
                || ThaoTacCuocHop.daBatDau(ch)
                || ThaoTacCuocHop.daKetThuc(ch)
                || !"DANG_CHUAN_BI".equals(ch.getTrangThai())) {
            throw loi(HttpStatus.CONFLICT, "Yêu cầu không còn chờ xử lý");
        }
        YeuCauPheDuyet moiNhat = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(ch.getCuocHopId());
        if (moiNhat == null || !id.equals(moiNhat.getYeuCauPheDuyetId())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ xử lý lần trình mới nhất");
        }
        return yc;
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
