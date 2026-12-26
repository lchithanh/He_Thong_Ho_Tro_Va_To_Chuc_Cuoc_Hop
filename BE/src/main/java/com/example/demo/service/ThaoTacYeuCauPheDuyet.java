package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;

/** Áp dụng quyết định của người xử lý lên yêu cầu phê duyệt. */
final class ThaoTacYeuCauPheDuyet {

    private ThaoTacYeuCauPheDuyet() {
    }

    static void pheDuyet(YeuCauPheDuyet yeuCau) {
        kiemTraDangChoXuLy(yeuCau);
        yeuCau.setTrangThai(TrangThai.DA_DUYET);
    }

    static void traLai(YeuCauPheDuyet yeuCau) {
        kiemTraDangChoXuLy(yeuCau);
        yeuCau.setTrangThai(TrangThai.TRA_LAI);
    }

    private static void kiemTraDangChoXuLy(YeuCauPheDuyet yeuCau) {
        if (yeuCau.getTrangThai() != TrangThai.CHO_DUYET) {
            throw new IllegalStateException(
                    "Yêu cầu không còn chờ xử lý");
        }
    }

    static void tuChoi(YeuCauPheDuyet yeuCau) {
        kiemTraDangChoXuLy(yeuCau);
        yeuCau.setTrangThai(TrangThai.TU_CHOI);
    }

    static void huy(YeuCauPheDuyet yeuCau) {
        kiemTraDangChoXuLy(yeuCau);
        yeuCau.setTrangThai(TrangThai.DA_HUY);
    }

    /** Khởi tạo yêu cầu cho lần trình mới, giữ lịch sử các lần trước để đối chiếu. */
    static YeuCauPheDuyet taoYeuCauKeHoach(
            CuocHop cuocHop,
            NguoiDung nguoiTrinh,
            NguoiDung nguoiDuyet,
            NguoiDung thuKyTiepNhan,
            String capPheDuyet,
            String ghiChu) {
        YeuCauPheDuyet yeuCauPheDuyet = new YeuCauPheDuyet();
        yeuCauPheDuyet.setTrangThai(TrangThai.CHO_DUYET);
        yeuCauPheDuyet.setCuocHop(cuocHop);
        yeuCauPheDuyet.setNguoiTrinh(nguoiTrinh);
        yeuCauPheDuyet.setNguoiDuyet(nguoiDuyet);
        yeuCauPheDuyet.setThuKyTiepNhan(thuKyTiepNhan);
        yeuCauPheDuyet.setCapPheDuyet(capPheDuyet);
        yeuCauPheDuyet.setLoaiYeuCau(LoaiYeuCau.KE_HOACH_CUOC_HOP);
        yeuCauPheDuyet.setGhiChuTrinh(ghiChu);
        return yeuCauPheDuyet;
    }
}
