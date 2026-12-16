package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.LanGiamTyLeThamDu;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Điều kiện mở cuộc họp, dùng chung cho báo cáo chuẩn bị và kiểm tra khi bắt đầu. */
@Service
@RequiredArgsConstructor
public class DieuKienBatDauService {
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final PhanCongXuLyKeHoachService phanCong;
    private final KhachMoiCuocHopRepository khachRepository;

    public record NguoiDieuHanh(Integer nguoiDungId, String hoTen, String vaiTro,
            boolean hoatDong, boolean daCoMat) {}
    public record NguoiThamDu(Integer id, boolean khachNgoai, String hoTen, String vaiTro,
            String trangThaiMoi, boolean hoatDong, boolean daCoMat, String loaiThamDu, boolean coTheDiemDanh) {}
    public record BaoCao(boolean duocBatDau, boolean duocDiemDanh,
            LocalDateTime moDiemDanhLuc, LocalDateTime batDauDuKien, LocalDateTime ketThucDuKien, List<NguoiDieuHanh> nguoiDieuHanh, List<String> canXuLy, List<String> canhBao,
            List<NguoiThamDu> danhSachThamDu, int tongMoi, int coMat, int tongTinhTyLe, int coMatTinhTyLe, int tyLeToiThieu,
            boolean datTyLe, boolean duocNgoaiLe, List<LanGiamTyLeThamDu> lichSuGiamTyLe) {}

    NguoiDung thuKyToChuc(CuocHop hop) {
        var lanTrinh = phanCong.layLanTrinhMoiNhat(hop.getCuocHopId());
        return lanTrinh != null && lanTrinh.getThuKyBanGiao() != null
                ? lanTrinh.getThuKyBanGiao() : phanCong.layThuKyBanDau(hop.getCuocHopId());
    }

    static LocalDateTime mocMoDiemDanh(LichHop lich) {
        return lich == null || lich.getThoiGianBatDau() == null
                ? null : lich.getThoiGianBatDau().minusMinutes(30);
    }

    static boolean trongGioDiemDanh(LichHop lich, LocalDateTime now) {
        var moc = mocMoDiemDanh(lich);
        return moc != null && !now.isBefore(moc);
    }

    static boolean trongGioDiemDanhTruocHop(LichHop lich, LocalDateTime now) {
        return trongGioDiemDanh(lich, now)
                && (lich.getThoiGianKetThuc() == null || now.isBefore(lich.getThoiGianKetThuc()));
    }

    static boolean daCoMat(ThanhVienCuocHop tv, LichHop lich, LocalDateTime now) {
        if (lich == null || tv == null || !"CO_MAT".equals(tv.getTrangThaiThamDu())
                || tv.getThoiGianRoiCuocHop() != null) return false;
        var doiChieu = tv.getThoiGianDoiChieuDiemDanh();
        return diemDanhHopLe(lich, doiChieu, now);
    }

    static boolean diemDanhHopLe(LichHop lich, LocalDateTime moc, LocalDateTime now) {
        return lich != null && moc != null && !moc.isAfter(now)
                && trongGioDiemDanh(lich, moc)
                && (lich.getThoiGianXacNhan() == null || !moc.isBefore(lich.getThoiGianXacNhan()));
    }

    static boolean datTyLe(int coMat, int tong, int nguong) {
        return nguong == 0 || (tong > 0 && (long) coMat * 100 >= (long) tong * nguong);
    }

    static boolean laLoiMoiThanhVien(ThanhVienCuocHop tv) {
        return tv != null && "THAM_DU".equals(tv.getVaiTroTaiCuocHop())
                && !"DA_HUY".equals(tv.getTrangThaiMoi());
    }

    boolean laNguoiDieuHanh(CuocHop hop, Integer id) {
        var thuKy = thuKyToChuc(hop);
        return ThaoTacCuocHop.laNguoiChuTri(hop, id)
                || (thuKy != null && Objects.equals(thuKy.getNguoiDungId(), id));
    }

    BaoCao baoCao(CuocHop hop, Integer nguoiDungId, LocalDateTime now) {
        var lich = ThaoTacCuocHop.lichHienHanh(hop);
        boolean trongHoacSauHop = ThaoTacCuocHop.dangDienRa(hop) || "DA_KET_THUC".equals(hop.getTrangThai());
        boolean dangChuanBi = ThaoTacCuocHop.coTheLapLich(hop);
        boolean lichHopLe = ThaoTacCuocHop.coLichDaXacNhan(hop);
        boolean quaGio = lichHopLe && lich.getThoiGianKetThuc() != null && !now.isBefore(lich.getThoiGianKetThuc());
        boolean denGio = lichHopLe && trongGioDiemDanh(lich, now) && !quaGio;
        List<String> canXuLy = new ArrayList<>();
        if (!dangChuanBi) canXuLy.add("Cuộc họp chưa ở bước tổ chức hoặc đã bắt đầu.");
        if (!lichHopLe) canXuLy.add("Cần lịch đã xác nhận, không có yêu cầu dời lịch đang chờ.");
        List<String> canhBao = new ArrayList<>();
        if (lichHopLe && !trongHoacSauHop) {
            if (!trongGioDiemDanh(lich, now)) canhBao.add("Chưa đến thời điểm mở điểm danh (trước giờ họp 30 phút).");
            if (now.isBefore(lich.getThoiGianBatDau())) canXuLy.add("Chưa đến giờ bắt đầu theo lịch đã xác nhận.");
            if (quaGio) canXuLy.add("Lịch đã hết giờ. Cần dời lịch trước khi tổ chức.");
        }
        var thanhVien = thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(hop.getCuocHopId());
        NguoiDung chuTri = hop.getNguoiChuTri();
        NguoiDung thuKy = thuKyToChuc(hop);
        var nguoiDieuHanh = List.of(muc(chuTri, "Chủ trì", thanhVien, lich, now, trongHoacSauHop),
                muc(thuKy, "Thư ký tổ chức", thanhVien, lich, now, trongHoacSauHop));
        for (var muc : nguoiDieuHanh) {
            if (!muc.hoatDong()) canXuLy.add(muc.vaiTro() + " chưa được phân công hoặc tài khoản không hoạt động.");
            else if (!muc.daCoMat()) (trongHoacSauHop ? canhBao : canXuLy).add(muc.vaiTro() + " chưa được thư ký xác nhận có mặt.");
        }
        if (thuKy != null && !phanCong.laThuKyToChuc(hop, thuKy.getNguoiDungId())) {
            canXuLy.add("Thư ký chưa được bàn giao quyền tổ chức.");
        }
        if (chuTri != null && thuKy != null && Objects.equals(chuTri.getNguoiDungId(), thuKy.getNguoiDungId())) {
            canXuLy.add("Chủ trì và thư ký tổ chức phải là hai người khác nhau.");
        }
        boolean duocDiemDanh = dangChuanBi && denGio && phanCong.laThuKyToChuc(hop, nguoiDungId);
        var ds = new ArrayList<NguoiThamDu>();
        var ids = new java.util.HashSet<Integer>();
        for (var m : nguoiDieuHanh) {
            if (m.nguoiDungId() != null && ids.add(m.nguoiDungId())) {
                ds.add(new NguoiThamDu(m.nguoiDungId(), false, m.hoTen(), m.vaiTro(),
                        "PHAN_CONG", m.hoatDong(), m.daCoMat(), "BAT_BUOC", m.hoatDong()));
            }
        }
        for (var tv : thanhVien) {
            if (!laLoiMoiThanhVien(tv) || !ids.add(tv.getId().getNguoiDungId())) continue;
            var nd = tv.getNguoiDung();
            boolean hoatDong = nd != null && NguoiDungHienTaiService.dangHoatDong(nd);
            ds.add(new NguoiThamDu(tv.getId().getNguoiDungId(), false,
                    nd == null ? "Thành viên" : nd.getHoTen(), "Thành viên", tv.getTrangThaiMoi(),
                    hoatDong, hoatDong && !"TU_CHOI".equals(tv.getTrangThaiMoi()) && coMatTheoGiaiDoan(tv, lich, now, trongHoacSauHop),
                    QuyTacLoiMoiHop.loaiThamDu(hop, tv), hoatDong && !"TU_CHOI".equals(tv.getTrangThaiMoi())));
        }
        for (var khach : khachRepository.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(hop.getCuocHopId())) {
            if ("DA_HUY".equals(khach.getTrangThaiMoi())) continue;
            ds.add(new NguoiThamDu(khach.getKhachMoiCuocHopId(), true, khach.getKhachMoi().getHoTen(),
                    "Khách ngoài", khach.getTrangThaiMoi(), true,
                    !"TU_CHOI".equals(khach.getTrangThaiMoi()) && "CO_MAT".equals(khach.getTrangThaiThamDu())
                    && (trongHoacSauHop || diemDanhHopLe(lich, khach.getThoiGianDiemDanh(), now)), "CHUA_PHAN_LOAI", !"TU_CHOI".equals(khach.getTrangThaiMoi())));
        }
        int tong = ds.size(), coMat = (int) ds.stream().filter(NguoiThamDu::daCoMat).count();
        int nguong = hop.getTyLeThamDuToiThieu();
        // Chỉ người được phân loại rõ là nắm thông tin không tính vào điều kiện.
        // Lời mời cũ chưa phân loại và khách ngoài giữ cách tính thận trọng trước đây.
        var tinhTyLe = ds.stream().filter(m -> !QuyTacLoiMoiHop.NAM_THONG_TIN.equals(m.loaiThamDu())).toList();
        int tongTinhTyLe = tinhTyLe.size(), coMatTinhTyLe = (int) tinhTyLe.stream().filter(NguoiThamDu::daCoMat).count();
        boolean dat = datTyLe(coMatTinhTyLe, tongTinhTyLe, nguong);
        boolean ngoaiLe = !dat && canXuLy.isEmpty() && ThaoTacCuocHop.laNguoiChuTri(hop, nguoiDungId);
        if (!dat) canhBao.add("Chưa đạt tỷ lệ tối thiểu " + nguong + "%." + (trongHoacSauHop ? " Không khóa cuộc họp." : " Chỉ chủ trì được tiếp tục với lý do."));
        return new BaoCao(canXuLy.isEmpty() && dat, duocDiemDanh,
                lichHopLe ? mocMoDiemDanh(lich) : null, lichHopLe ? lich.getThoiGianBatDau() : null,
                lichHopLe ? lich.getThoiGianKetThuc() : null, nguoiDieuHanh, List.copyOf(canXuLy), List.copyOf(canhBao),
                List.copyOf(ds), tong, coMat, tongTinhTyLe, coMatTinhTyLe, nguong, dat, ngoaiLe, List.copyOf(hop.getLichSuGiamTyLeThamDu()));
    }

    /** Read-only aggregate for callers that have already checked meeting access. */
    public record TongHopThamDu(int tongMoi, int coMatHienTai, int khachNgoai,
            int khachNgoaiCoMat) {}

    public TongHopThamDu tongHopChoAi(CuocHop hop, Integer actor) {
        var bc = baoCao(hop, actor, LocalDateTime.now());
        return new TongHopThamDu(bc.tongMoi(), bc.coMat(),
                (int) bc.danhSachThamDu().stream().filter(NguoiThamDu::khachNgoai).count(),
                (int) bc.danhSachThamDu().stream().filter(m -> m.khachNgoai() && m.daCoMat()).count());
    }

    private NguoiDieuHanh muc(NguoiDung nd, String vaiTro, List<ThanhVienCuocHop> danhSach,
            LichHop lich, LocalDateTime now, boolean trongHoacSauHop) {
        if (nd == null) return new NguoiDieuHanh(null, null, vaiTro, false, false);
        var tv = danhSach.stream().filter(muc -> Objects.equals(muc.getId().getNguoiDungId(), nd.getNguoiDungId()))
                .findFirst().orElse(null);
        return new NguoiDieuHanh(nd.getNguoiDungId(), nd.getHoTen(), vaiTro,
                NguoiDungHienTaiService.dangHoatDong(nd),
                NguoiDungHienTaiService.dangHoatDong(nd) && coMatTheoGiaiDoan(tv, lich, now, trongHoacSauHop));
    }

    private static boolean coMatTheoGiaiDoan(ThanhVienCuocHop tv, LichHop lich,
            LocalDateTime now, boolean trongHoacSauHop) {
        if (!trongHoacSauHop) return daCoMat(tv, lich, now);
        return tv != null && "CO_MAT".equals(tv.getTrangThaiThamDu())
                && tv.getThoiGianRoiCuocHop() == null;
    }

    BaoCao truocThayDoiThamDu(CuocHop hop, Integer actor) {
        return ThaoTacCuocHop.dangDienRa(hop) ? baoCao(hop, actor, LocalDateTime.now()) : null;
    }

    void ghiNhanGiamTyLe(CuocHop hop, BaoCao truoc, Integer actor) {
        if (truoc == null || !ThaoTacCuocHop.dangDienRa(hop)) return;
        var now = LocalDateTime.now();
        var sau = baoCao(hop, actor, now);
        if (tyLeGiam(truoc.coMatTinhTyLe(), truoc.tongTinhTyLe(), sau.coMatTinhTyLe(), sau.tongTinhTyLe())) {
            hop.getLichSuGiamTyLeThamDu().add(new LanGiamTyLeThamDu(now,
                    truoc.coMatTinhTyLe(), truoc.tongTinhTyLe(), sau.coMatTinhTyLe(), sau.tongTinhTyLe(), actor));
        }
    }

    static boolean tyLeGiam(int coMatTruoc, int tongTruoc, int coMatSau, int tongSau) {
        return tongTruoc > 0 && tongSau > 0
                && (long) coMatSau * tongTruoc < (long) coMatTruoc * tongSau;
    }

    void kiemTraBatDau(CuocHop hop, Integer nguoiDungId, LocalDateTime now) {
        kiemTraBatDau(hop, nguoiDungId, now, null);
    }

    void kiemTraBatDau(CuocHop hop, Integer nguoiDungId, LocalDateTime now, String lyDo) {
        var baoCao = baoCao(hop, nguoiDungId, now);
        if (!baoCao.canXuLy().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, String.join(" ", baoCao.canXuLy()));
        }
        if (!baoCao.datTyLe()) {
            if (!baoCao.duocNgoaiLe()) throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì được bắt đầu khi chưa đạt tỷ lệ tham dự");
            if (lyDo == null || lyDo.isBlank() || lyDo.strip().length() > 1000)
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nhập lý do bắt đầu khi thiếu người (tối đa 1000 ký tự)");
        }
        hop.setTongMoiKhiBatDau(baoCao.tongMoi());
        hop.setCoMatKhiBatDau(baoCao.coMat());
        hop.setTongTinhTyLeKhiBatDau(baoCao.tongTinhTyLe());
        hop.setCoMatTinhTyLeKhiBatDau(baoCao.coMatTinhTyLe());
        hop.setNguoiBatDauId(nguoiDungId);
        hop.setLyDoBatDauThieu(baoCao.datTyLe() ? null : lyDo.strip());
        var lich = ThaoTacCuocHop.lichHienHanh(hop);
        var ids = baoCao.danhSachThamDu().stream().filter(m -> !m.khachNgoai()).map(NguoiThamDu::id).toList();
        for (var tv : thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(hop.getCuocHopId())) {
            if (tv.getThoiGianDoiChieuDiemDanh() != null
                    && tv.getThoiGianTuDiemDanh() == null && tv.getThoiGianRoiCuocHop() == null
                    && (!ids.contains(tv.getId().getNguoiDungId()) || !diemDanhHopLe(lich, tv.getThoiGianDoiChieuDiemDanh(), now))) {
                tv.setTrangThaiThamDu("CHUA_DIEM_DANH");
                tv.setThoiGianDiemDanh(null);
                tv.setThoiGianDoiChieuDiemDanh(null);
            }
        }
        for (var khach : khachRepository.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(hop.getCuocHopId())) {
            if (khach.getThoiGianDiemDanh() != null && ("DA_HUY".equals(khach.getTrangThaiMoi())
                    || !diemDanhHopLe(lich, khach.getThoiGianDiemDanh(), now))) {
                khach.setTrangThaiThamDu("CHUA_DIEM_DANH");
                khach.setThoiGianDiemDanh(null);
            }
        }
    }
}
