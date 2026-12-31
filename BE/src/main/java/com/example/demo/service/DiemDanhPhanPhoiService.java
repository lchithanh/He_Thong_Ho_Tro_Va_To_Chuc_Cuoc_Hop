package com.example.demo.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.HoSoPhongHopResponses.VanBan;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DiemDanhPhanPhoiService {
    private final HoSoPhongHopService hoSoPhongHop;
    private final KhachNgoaiCuocHopService loiMoi;
    private final PhongKhachService phongKhach;
    private final TepPhatHanhService tep;
    private final ThanhVienCuocHopRepository thanhVien;
    private final KhachMoiCuocHopRepository khachMoi;

    public byte[] choThanhVien(int hopId, int nguoiDungId) {
        HoSo hoSo = hoSoPhongHop.xem(hopId, nguoiDungId);
        if (!daPhanPhoi(hoSo.bienBan()) && !daPhanPhoi(hoSo.ketLuan())) {
            throw chuaDuocCap();
        }
        return taoExcel(hopId, "Điểm danh cuộc họp #" + hopId);
    }

    private boolean daPhanPhoi(VanBan ban) {
        return ChiaSeHoSoService.hienHanh(ban) && ban.hieuLuc().duocTaiZip();
    }

    // Khách chỉ cung cấp mã phiên và lời mời. Máy chủ tự xác định cuộc họp và phiên bản.
    public byte[] zipChoKhach(String maMoi) {
        KhachMoiCuocHop khach = loiMoi.timLoiMoi(maMoi);
        CuocHop hop = khach.getCuocHop();
        Map<String, Integer> phienBan = phongKhach.pdfDuocCap(khach);
        Map<String, byte[]> ds = new LinkedHashMap<>();
        for (String loai : List.of("bien-ban", "ket-luan")) {
            Integer ban = phienBan.get(loai);
            if (ban == null) continue;
            String ten = "bien-ban".equals(loai) ? "BienBan" : "KetLuan";
            ds.put(ten + "-v" + ban + ".pdf", tep.taiChoKhach(hop, loai, ban));
        }
        if (ds.isEmpty()) throw chuaDuocCap();
        ds.put("DanhSachDiemDanh.xlsx", taoExcel(hop.getCuocHopId(), hop.getTieuDe()));
        return TepPhanPhoi.nen(ds);
    }

    // Bản dành cho người nhận không kèm email, số điện thoại, ghi chú hoặc thời gian ra vào.
    byte[] taoExcel(int hopId, String tieuDe) {
        return XuatExcelService.taoTep(tieuDe, layDanhSach(hopId), false);
    }

    byte[] taoExcelQuanLy(int hopId, String tieuDe) {
        return XuatExcelService.taoTep(tieuDe, layDanhSach(hopId), true);
    }

    private List<TepPhanPhoi.Dong> layDanhSach(int hopId) {

        List<TepPhanPhoi.Dong> ds = new ArrayList<>();

        // 1. Thành viên nội bộ
        for (ThanhVienCuocHop tv : thanhVien
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(hopId)) {

            boolean tuChoi = "TU_CHOI".equals(tv.getTrangThaiMoi());

            if (tv.getNguoiDung() == null) {
                continue;
            }

            if (!ThanhVienCuocHopService.coLoiMoiHopLe(tv)
                    && !tuChoi) {
                continue;
            }

            String trangThai = tv.getTrangThaiThamDu();

            if (tuChoi) {
                trangThai = "VANG_CO_BAO_TRUOC";
            }

            String donVi = "";

            if (tv.getNguoiDung().getPhongBan() != null) {
                donVi = tv.getNguoiDung()
                        .getPhongBan()
                        .getTenPhongBan();
            }

            ds.add(new TepPhanPhoi.Dong(
                    tv.getNguoiDung().getHoTen(),
                    "Nội bộ",
                    trangThai,
                    donVi,
                    tv.getNguoiDung().getChucVu()));
        }

        // 2. Khách mời bên ngoài
        for (KhachMoiCuocHop khach : khachMoi
                .findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(hopId)) {

            if (khach.getKhachMoi() == null
                    || "DA_HUY".equals(khach.getTrangThaiMoi())) {
                continue;
            }

            String trangThai = khach.getTrangThaiThamDu();

            if ("TU_CHOI".equals(khach.getTrangThaiMoi())) {
                trangThai = "VANG_CO_BAO_TRUOC";
            }

            ds.add(new TepPhanPhoi.Dong(
                    khach.getKhachMoi().getHoTen(),
                    "Khách mời",
                    trangThai,
                    khach.getKhachMoi().getDonViCongTac(),
                    khach.getKhachMoi().getChucVu()));
        }

        return ds;
    }

    private ResponseStatusException chuaDuocCap() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Không còn văn bản được phân phối cho bạn.");
    }
}
