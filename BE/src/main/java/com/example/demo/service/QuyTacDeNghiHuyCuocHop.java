package com.example.demo.service;

import java.util.List;
import java.util.Objects;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.LichSuPheDuyet;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.LichSuPheDuyetRepository;

/** Đề nghị hủy chỉ có hiệu lực đối với đúng lịch và lần duyệt hiện hành. */
final class QuyTacDeNghiHuyCuocHop {
    static final String DE_NGHI = "DE_NGHI_HUY";
    static final String DONG_Y = "DONG_Y_HUY";
    static final String TU_CHOI = "TU_CHOI_HUY";
    static final String RUT = "RUT_DE_NGHI_HUY";
    static final List<String> HANH_DONG = List.of(DE_NGHI, DONG_Y, TU_CHOI, RUT);

    private QuyTacDeNghiHuyCuocHop() {
    }

    static List<LichSuPheDuyet> lichSu(
            LichSuPheDuyetRepository repo,
            CuocHop cuocHop,
            LichHop lich,
            YeuCauPheDuyet yeuCauPheDuyet) {
        if (lich == null
                || yeuCauPheDuyet == null
                || lich.getLichHopId() == null
                || yeuCauPheDuyet.getYeuCauPheDuyetId() == null) {
            return List.of();
        }
        return repo
                .findByLichHop_LichHopIdAndYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
                        lich.getLichHopId(),
                        yeuCauPheDuyet.getYeuCauPheDuyetId(),
                        "LICH_HOP",
                        HANH_DONG);
    }

    static boolean dangCho(
            LichSuPheDuyetRepository repo,
            CuocHop cuocHop,
            LichHop lich,
            YeuCauPheDuyet yeuCauPheDuyet) {
        if (!ThaoTacCuocHop.coTheLapLich(cuocHop)) {
            return false;
        }
        List<LichSuPheDuyet> logs = lichSu(repo, cuocHop, lich, yeuCauPheDuyet);
        return !logs.isEmpty() && DE_NGHI.equals(logs.getFirst().getHanhDong());
    }

    /** So khớp mã đề nghị để không xử lý nhầm yêu cầu hủy mới hơn. */
    static boolean dungDeNghi(Integer hienTai, Integer guiLen) {
        return hienTai != null && Objects.equals(hienTai, guiLen);
    }
}
