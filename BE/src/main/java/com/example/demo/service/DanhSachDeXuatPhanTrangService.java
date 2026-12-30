package com.example.demo.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.demo.dto.response.DeXuatCuocHopResponse;
import com.example.demo.entity.CuocHop;
import com.example.demo.dto.response.TrangDanhSachResponse;
import lombok.RequiredArgsConstructor;

/** Tái sử dụng quy tắc phân quyền hiện có, lọc toàn bộ trước khi cắt trang. */
@Service
@RequiredArgsConstructor
public class DanhSachDeXuatPhanTrangService {
    private final DeXuatCuocHopService deXuat;

    @Transactional(readOnly = true)
    public TrangDanhSachResponse<DeXuatCuocHopResponse> layTrang(int id, int trang, int coTrang,
            String tuKhoa, String phamVi, String trangThai, LocalDate tuNgay, LocalDate denNgay) {
        List<CuocHop> tatCa = deXuat.layCuocHopDeXuat(id);
        List<CuocHop> phuHop = new ArrayList<>();
        Map<String, Integer> thongKe = new HashMap<>();
        for (CuocHop hop : tatCa) {
            String phanHoi = deXuat.trangThaiPhanHoiKhiLoc(hop);
            String tt = trangThaiHienThi(hop.getTrangThai(), hop.getBuocXuLyHienTai(), phanHoi);
            thongKe.merge(tt, 1, Integer::sum);
            if (phamVi != null && !phamVi.isEmpty() && !phamVi.equals(hop.getPhamViCuocHop())) continue;
            if (trangThai != null && !trangThai.isEmpty() && !trangThai.equals(tt)
                    && !trangThai.equals(nhanTrangThai(tt, hop.getBuocXuLyHienTai(), phanHoi))) continue;
            String ma = hop.getMaCuocHop() == null || hop.getMaCuocHop().isEmpty() ? String.valueOf(hop.getCuocHopId()) : hop.getMaCuocHop();
            if (!LocDanhSachHoSo.khopTuKhoa(hop.getTieuDe() + " " + ma, tuKhoa)) continue;
            if (!LocDanhSachHoSo.khopNgay(hop.getNgayTao(), tuNgay, denNgay)) continue;
            phuHop.add(hop);
        }
        thongKe.put("", tatCa.size());
        TrangDanhSachResponse<CuocHop> trangHop = TrangDanhSachResponse.tu(phuHop, trang, coTrang, tatCa.size(), thongKe);
        List<DeXuatCuocHopResponse> ketQua = new ArrayList<>();
        for (CuocHop hop : trangHop.danhSach()) {
            ketQua.add(deXuat.chuyenDeXuatResponse(hop, id));
        }
        return new TrangDanhSachResponse<>(ketQua, trangHop.trang(), trangHop.coTrang(),
                trangHop.tongSo(), trangHop.tongToanBo(), trangHop.thongKe());
    }

    static String trangThaiHienThi(String trangThai, String buoc, String phanHoi) {
        if (!"DANG_CHUAN_BI".equals(trangThai)) return trangThai;
        if ("CHO_GUI_CAP_TREN".equals(buoc)) return buoc;
        if ("LAP_KE_HOACH".equals(buoc) && phanHoi != null
                && List.of("TRA_LAI", "MO_LAI").contains(phanHoi)) return "TRA_LAI";
        if (buoc != null && List.of("CHO_TRUONG_PHONG", "CHO_TRUONG_NHOM", "CHO_LANH_DAO",
                "CHO_THU_KY_LANH_DAO", "THU_KY_LANH_DAO_XU_LY").contains(buoc)) return "CHO_DUYET";
        return trangThai;
    }

    static String nhanTrangThai(String tt, String buoc, String phanHoi) {
        if ("TRA_LAI".equals(tt) && "MO_LAI".equals(phanHoi)) return "MO_LAI";
        if ("CHO_DUYET".equals(tt) && buoc != null
                && List.of("CHO_TRUONG_PHONG", "CHO_TRUONG_NHOM", "CHO_LANH_DAO", "CHO_THU_KY_LANH_DAO",
                        "THU_KY_LANH_DAO_XU_LY").contains(buoc)) return buoc;
        return tt;
    }
}
