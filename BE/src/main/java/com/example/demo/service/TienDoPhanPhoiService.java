package com.example.demo.service;

import com.example.demo.entity.KhachMoiCuocHop;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.YeuCauPheDuyet;
import java.util.HashSet;
import java.util.Set;
import com.example.demo.entity.PhanPhoiHoSo;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TienDoHoSo;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TienDoVanBan;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TienDoPhanPhoiService {
    private final CuocHopRepository cuocHop;
    private final BienBanCuocHopRepository bienBan;
    private final KetLuanCuocHopRepository ketLuan;
    private final ThanhVienCuocHopRepository thanhVien;
    private final KhachMoiCuocHopRepository khachMoi;
    private final PhanCongXuLyKeHoachService phanCong;
    private final PhongKhachService phongKhach;
    private final NguoiDungHienTaiService taiKhoan;
    private final QuyenPhanPhoiService quyenPhanPhoi;

    @Transactional(readOnly = true)
    public List<TienDoHoSo> cuaToi(int id) {
        return cuaToi(id, null);
    }

    @Transactional(readOnly = true)
    public List<TienDoHoSo> cuaToi(int id, Integer hopDich) {
        taiKhoan.layTaiKhoanHoatDong(id);
        List<CuocHop> ungVien = cuocHop.timHoSoSauHopLienQuan(
                id, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET, hopDich);
        List<Integer> ids = new ArrayList<>();
        // Kiểm tra quyền trước khi tải dữ liệu liên quan.
        List<CuocHop> duocQuanLy = new ArrayList<>();
        List<Integer> maUngVien = new ArrayList<>();
        for (CuocHop hop : ungVien) maUngVien.add(hop.getCuocHopId());
        Map<Integer, YeuCauPheDuyet> lanTrinh = phanCong.layLanTrinhTheoCuocHop(maUngVien);
        for (CuocHop hop : ungVien) {
            int ma = hop.getCuocHopId();
            YeuCauPheDuyet giao = lanTrinh.get(ma);
            if (!ThaoTacCuocHop.laNguoiChuTri(hop, id)
                    && !phanCong.laThuKyDuocBanGiaoHoSo(hop, id, giao)) continue;
            duocQuanLy.add(hop);
            ids.add(ma);
        }
        if (ids.isEmpty()) return List.of();

        // Mỗi loại dữ liệu chỉ lấy một lần cho danh sách cuộc họp được quản lý.
        Map<Integer, List<PhanPhoiHoSo>> quyenTheoHop = quyenPhanPhoi.theoCacCuocHop(ids);
        Map<Integer, BienBanCuocHop> bbTheoHop = new HashMap<>();
        for (BienBanCuocHop bb : bienBan.findByCuocHop_CuocHopIdIn(ids)) {
            bbTheoHop.put(bb.getCuocHop().getCuocHopId(), bb);
        }
        Map<Integer, KetLuanCuocHop> klTheoHop = new HashMap<>();
        for (KetLuanCuocHop kl : ketLuan.findByCuocHop_CuocHopIdIn(ids)) {
            klTheoHop.put(kl.getCuocHop().getCuocHopId(), kl);
        }
        Map<Integer, List<ThanhVienCuocHop>> tvTheoHop = new HashMap<>();
        for (ThanhVienCuocHop tv : thanhVien.findByCuocHop_CuocHopIdIn(ids)) {
            tvTheoHop.computeIfAbsent(tv.getCuocHop().getCuocHopId(), ma -> new ArrayList<>()).add(tv);
        }
        Map<Integer, List<KhachMoiCuocHop>> khachTheoHop = new HashMap<>();
        for (KhachMoiCuocHop khach : khachMoi.findByCuocHop_CuocHopIdIn(ids)) {
            khachTheoHop.computeIfAbsent(khach.getCuocHop().getCuocHopId(), ma -> new ArrayList<>()).add(khach);
        }

        List<TienDoHoSo> ds = new ArrayList<>();
        for (CuocHop hop : duocQuanLy) {
            int ma = hop.getCuocHopId();
            YeuCauPheDuyet giao = lanTrinh.get(ma);
            List<PhanPhoiHoSo> quyen = quyenTheoHop.getOrDefault(ma, List.of());
            BienBanCuocHop bb = bbTheoHop.get(ma);
            KetLuanCuocHop kl = klTheoHop.get(ma);
            List<Integer> noiBo = new ArrayList<>();
            for (ThanhVienCuocHop tv : tvTheoHop.getOrDefault(ma, List.of())) {
                var nd = tv.getNguoiDung();
                if (nd == null || !ThanhVienCuocHopService.coLoiMoiHopLe(tv) || !NguoiDungHienTaiService.dangHoatDong(nd)) continue;
                Integer nguoi = nd.getNguoiDungId();
                if (ThaoTacCuocHop.laNguoiChuTri(hop, nguoi)) continue;
                boolean thuKy = giao != null && giao.getThuKyBanGiao() != null
                        ? phanCong.laThuKyDaNhanBanGiao(giao, nguoi) : "THU_KY".equals(tv.getVaiTroTaiCuocHop());
                if (!thuKy) noiBo.add(nguoi);
            }
            List<KhachMoiCuocHop> khach = khachTheoHop.getOrDefault(ma, List.of());
            var b = dem(quyen, "bien-ban", bb == null ? "CHUA_SOAN" : bb.getTrangThai(),
                    bb == null ? null : bb.getLichSuSauPhatHanh(), bb == null ? null : bb.getXuLySauPhatHanh(), noiBo, khach);
            var k = dem(quyen, "ket-luan", kl == null ? "CHUA_SOAN" : kl.getTrangThai(),
                    kl == null ? null : kl.getLichSuSauPhatHanh(), kl == null ? null : kl.getXuLySauPhatHanh(), noiBo, khach);
            ds.add(new TienDoHoSo(ma, hop.getTieuDe(), ThaoTacCuocHop.laNguoiChuTri(hop, id), List.of(b, k),
                    hop.getMaCuocHop(), ten(hop.getNguoiChuTri()), ten(hop.getThuKyCuocHop()),
                    hop.getThoiGianKetThucThucTe()));
        }
        return ds;
    }

    private static String ten(NguoiDung nd) { return nd == null ? null : nd.getHoTen(); }

    private TienDoVanBan dem(List<PhanPhoiHoSo> quyen, String loai, String tt, String json, String xuLy, List<Integer> noiBo,
                       List<KhachMoiCuocHop> khach) {
        if (!"DA_PHAT_HANH".equals(tt)) return new TienDoVanBan(loai, tt, 0, 0, 0, false, null);
        var ds = LichSuVanBanPhatHanh.doc(json);
        var moi = ds.isEmpty() ? null : ds.getLast();
        int ban = moi == null ? 1 : moi.phienBan();
        boolean pdf = moi != null && moi.pdfChinhThuc() != null;
        int tong = noiBo.size();
        int daCap = 0;
        Set<Integer> ids = new HashSet<>();
        Set<Integer> khachDaCap = new HashSet<>();
        for (PhanPhoiHoSo muc : quyen) {
            if (!loai.equals(muc.getLoaiVanBan()) || muc.getPhienBan() != ban) continue;
            if (muc.getNguoiDungId() != null) ids.add(muc.getNguoiDungId());
            if (muc.getKhachMoiCuocHopId() != null) khachDaCap.add(muc.getKhachMoiCuocHopId());
        }
        for (int id : noiBo) if (ids.contains(id)) daCap++;
        if (moi != null && "THU_HOI".equals(moi.thaoTac())) tt = "DA_THU_HOI";
        for (var moiKhach : khach) {
            if (!pdf || !phongKhach.thamGia(moiKhach)) continue;
            tong++;
            if (khachDaCap.contains(moiKhach.getKhachMoiCuocHopId())) daCap++;
        }
        return new TienDoVanBan(loai, tt, ban, daCap, tong, pdf, DuyetSauPhatHanhService.trangThaiCho(xuLy));
    }
}
