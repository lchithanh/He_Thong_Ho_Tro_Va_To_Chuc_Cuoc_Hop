package com.example.demo.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.example.demo.dto.response.HoSoSauHopResponse;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TienDoVanBan;
import com.example.demo.dto.response.TrangDanhSachResponse;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DanhSachHoSoSauHopService {
    private final TienDoPhanPhoiService tienDo;
    private final CuocHopRepository cuocHop;
    private final BienBanCuocHopRepository bienBan;
    private final KetLuanCuocHopRepository ketLuan;
    private final PhanCongXuLyKeHoachService phanCong;
    private final QuyenPhanPhoiService quyen;
    private final NguoiDungHienTaiService taiKhoan;

    public TrangDanhSachResponse<HoSoSauHopResponse> layTrang(int id, int trang, int coTrang,
            String tuKhoa, String loc, LocalDate tuNgay, LocalDate denNgay) {
        List<HoSoSauHopResponse> tatCa = layDanhSach(id, null);
        List<HoSoSauHopResponse> phuHop = new ArrayList<>();
        for (HoSoSauHopResponse hop : tatCa) {
            String tim = hop.tieuDe() + " " + LocDanhSachHoSo.chuoi(hop.ma()) + " " + LocDanhSachHoSo.chuoi(hop.chuTri());
            if (LocDanhSachHoSo.khopTuKhoa(tim, tuKhoa)
                    && LocDanhSachHoSo.khopNgay(hop.ketThuc(), tuNgay, denNgay)
                    && khopLoc(hop, loc)) phuHop.add(hop);
        }
        return TrangDanhSachResponse.tu(phuHop, trang, coTrang, tatCa.size(), Map.of());
    }

    public HoSoSauHopResponse chiTiet(int id, int hopId) {
        List<HoSoSauHopResponse> ds = layDanhSach(id, hopId);
        if (ds.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ được phép xem.");
        return ds.getFirst();
    }

    private List<HoSoSauHopResponse> layDanhSach(int id, Integer hopDich) {
        taiKhoan.layTaiKhoanHoatDong(id);
        Map<Integer, HoSoSauHopResponse> ds = new LinkedHashMap<>();
        for (var muc : tienDo.cuaToi(id, hopDich)) {
            ds.put(muc.id(), new HoSoSauHopResponse(muc.id(), muc.tieuDe(), muc.ma(), true, muc.chuTri(),
                    muc.tenChuTri(), muc.tenThuKy(), muc.ketThuc(), muc.vanBan()));
        }
        // Mở từ thông báo chỉ đọc văn bản của đúng cuộc họp, không dựng lại cả danh sách.
        if (hopDich != null) {
            if (ds.containsKey(hopDich)) return new ArrayList<>(ds.values());
            if (!cuocHop.coQuyenDocVanBanDaPhatHanh(hopDich, id, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET)) {
                return List.of();
            }
            bienBan.findByCuocHop_CuocHopId(hopDich).ifPresent(bb ->
                    them(ds, bb.getCuocHop(), "bien-ban", bb.getTrangThai(), bb.getLichSuSauPhatHanh(), id));
            ketLuan.findByCuocHop_CuocHopId(hopDich).ifPresent(kl ->
                    them(ds, kl.getCuocHop(), "ket-luan", kl.getTrangThai(), kl.getLichSuSauPhatHanh(), id));
            return new ArrayList<>(ds.values());
        }
        for (var bb : bienBan.timBienBanDaPhatHanhDuocXem(id, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET)) {
            them(ds, bb.getCuocHop(), "bien-ban", bb.getTrangThai(), bb.getLichSuSauPhatHanh(), id);
        }
        for (var kl : ketLuan.timKetLuanDaPhatHanhDuocXem(id, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET)) {
            them(ds, kl.getCuocHop(), "ket-luan", kl.getTrangThai(), kl.getLichSuSauPhatHanh(), id);
        }
        List<HoSoSauHopResponse> ketQua = new ArrayList<>(ds.values());
        ketQua.sort(Comparator.comparing(HoSoSauHopResponse::ketThuc, Comparator.nullsLast(Comparator.reverseOrder()))
                .thenComparing(Comparator.comparingInt(HoSoSauHopResponse::id).reversed()));
        return ketQua;
    }

    private void them(Map<Integer, HoSoSauHopResponse> ds, CuocHop hop, String loai, String trangThai, String json, int id) {
        int ma = hop.getCuocHopId();
        HoSoSauHopResponse cu = ds.get(ma);
        if (cu != null && cu.dieuHanh()) return;
        if (!"DA_PHAT_HANH".equals(trangThai)) return;
        if (!phanCong.quanLyHoSo(hop, id) && !phanCong.duocXemVanBanNoiBo(hop, id, json)) return;
        var hieuLuc = LichSuVanBanPhatHanh.xem(null, null, json);
        if (!"HIEN_HANH".equals(hieuLuc.trangThai())) return;
        boolean zip = quyen.duocNhanNoiBo(ma, id, loai, hieuLuc.phienBan());
        List<TienDoVanBan> vanBan = cu == null ? new ArrayList<>() : new ArrayList<>(cu.vanBan());
        vanBan.add(new TienDoVanBan(loai, "DA_PHAT_HANH", hieuLuc.phienBan(), 0, 0, false, null, zip));
        ds.put(ma, new HoSoSauHopResponse(ma, hop.getTieuDe(), hop.getMaCuocHop(), false, false,
                ten(hop.getNguoiChuTri()), ten(hop.getThuKyCuocHop()), hop.getThoiGianKetThucThucTe(), vanBan));
    }

    private static String ten(NguoiDung nd) { return nd == null ? null : nd.getHoTen(); }

    static boolean khopLoc(HoSoSauHopResponse hop, String loc) {
        if (loc == null || loc.isEmpty()) return true;
        boolean bb = false, kl = false, thuHoi = false, chuaCap = false, coViec = false;
        for (TienDoVanBan vb : hop.vanBan()) {
            boolean phatHanh = "DA_PHAT_HANH".equals(vb.trangThai());
            if (phatHanh && "bien-ban".equals(vb.loai())) bb = true;
            if (phatHanh && "ket-luan".equals(vb.loai())) kl = true;
            if ("DA_THU_HOI".equals(vb.trangThai())) thuHoi = true;
            if (hop.dieuHanh() && phatHanh && vb.daCap() == 0) chuaCap = true;
            if (hop.dieuHanh() && canXuLy(hop.laChuTri(), vb)) coViec = true;
        }
        return switch (loc) {
            case "viec" -> coViec;
            case "chua-cap" -> chuaCap;
            case "thuHoi" -> thuHoi;
            case "du" -> bb && kl;
            case "thieu" -> !bb || !kl;
            default -> true;
        };
    }

    private static boolean canXuLy(boolean chuTri, TienDoVanBan vb) {
        if (vb.dieuChinh() != null && !vb.dieuChinh().isEmpty()) return chuTri == "CHO_DUYET".equals(vb.dieuChinh());
        String tt = vb.trangThai();
        if ("CHO_DUYET".equals(tt)) return chuTri;
        if (List.of("DA_DUYET", "DA_PHE_DUYET").contains(tt)) return chuTri == "ket-luan".equals(vb.loai());
        if (!chuTri && List.of("CHUA_SOAN", "NHAP", "TRA_LAI", "BI_TRA_LAI").contains(tt)) return true;
        return "DA_PHAT_HANH".equals(tt) && vb.daCap() == 0 && vb.tong() > 0;
    }
}
