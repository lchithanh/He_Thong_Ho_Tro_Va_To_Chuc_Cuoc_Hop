package com.example.demo.service;

import com.example.demo.entity.KhachMoiCuocHop;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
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
        taiKhoan.layTaiKhoanHoatDong(id);
        List<TienDoHoSo> ds = new ArrayList<>();
        for (CuocHop hop : cuocHop.findDeXuatCuaNguoiDeXuatHoacThuKy(
                id, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET)) {
            if (!"DA_KET_THUC".equals(hop.getTrangThai()) || !phanCong.quanLyHoSo(hop, id)) continue;
            int ma = hop.getCuocHopId();
            var bb = bienBan.findByCuocHop_CuocHopId(ma).orElse(null);
            var kl = ketLuan.findByCuocHop_CuocHopId(ma).orElse(null);
            List<Integer> noiBo = new ArrayList<>();
            var giao = phanCong.layLanTrinhMoiNhat(ma);
            for (var tv : thanhVien.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(ma)) {
                var nd = tv.getNguoiDung();
                if (nd == null || !ThanhVienCuocHopService.coLoiMoiHopLe(tv) || !NguoiDungHienTaiService.dangHoatDong(nd)) continue;
                Integer nguoi = nd.getNguoiDungId();
                if (ThaoTacCuocHop.laNguoiChuTri(hop, nguoi)) continue;
                boolean thuKy = giao != null && giao.getThuKyBanGiao() != null
                        ? phanCong.laThuKyDaNhanBanGiao(giao, nguoi) : "THU_KY".equals(tv.getVaiTroTaiCuocHop());
                if (!thuKy) noiBo.add(nguoi);
            }
            var khach = khachMoi.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(ma);
            var b = dem(ma, "bien-ban", bb == null ? "CHUA_SOAN" : bb.getTrangThai(),
                    bb == null ? null : bb.getLichSuSauPhatHanh(), bb == null ? null : bb.getXuLySauPhatHanh(), noiBo, khach);
            var k = dem(ma, "ket-luan", kl == null ? "CHUA_SOAN" : kl.getTrangThai(),
                    kl == null ? null : kl.getLichSuSauPhatHanh(), kl == null ? null : kl.getXuLySauPhatHanh(), noiBo, khach);
            ds.add(new TienDoHoSo(ma, hop.getTieuDe(), ThaoTacCuocHop.laNguoiChuTri(hop, id), List.of(b, k)));
        }
        return ds;
    }

    private TienDoVanBan dem(int hopId, String loai, String tt, String json, String xuLy, List<Integer> noiBo,
                       List<KhachMoiCuocHop> khach) {
        if (!"DA_PHAT_HANH".equals(tt)) return new TienDoVanBan(loai, tt, 0, 0, 0, false, null);
        var ds = LichSuVanBanPhatHanh.doc(json);
        var moi = ds.isEmpty() ? null : ds.getLast();
        int ban = moi == null ? 1 : moi.phienBan();
        boolean pdf = moi != null && moi.pdfChinhThuc() != null;
        int tong = noiBo.size();
        int daCap = 0;
        Set<Integer> ids = quyenPhanPhoi.nguoiNhanNoiBo(hopId, loai, ban);
        for (int id : noiBo) if (ids.contains(id)) daCap++;
        if (moi != null && "THU_HOI".equals(moi.thaoTac())) tt = "DA_THU_HOI";
        for (var moiKhach : khach) {
            if (!pdf || !phongKhach.thamGia(moiKhach)) continue;
            tong++;
            if (phongKhach.duocNhanPdf(moiKhach, loai, ban)) daCap++;
        }
        return new TienDoVanBan(loai, tt, ban, daCap, tong, pdf, DuyetSauPhatHanhService.trangThaiCho(xuLy));
    }
}
