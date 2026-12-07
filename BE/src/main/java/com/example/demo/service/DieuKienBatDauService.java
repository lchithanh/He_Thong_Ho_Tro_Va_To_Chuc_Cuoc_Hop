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
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Điều kiện mở cuộc họp, dùng chung cho báo cáo chuẩn bị và kiểm tra khi bắt đầu. */
@Service
@RequiredArgsConstructor
public class DieuKienBatDauService {
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final PhanCongXuLyKeHoachService phanCong;

    public record NguoiDieuHanh(Integer nguoiDungId, String hoTen, String vaiTro,
            boolean hoatDong, boolean daCoMat) {}
    public record BaoCao(boolean duocBatDau, boolean duocDiemDanh,
            LocalDateTime moDiemDanhLuc, List<NguoiDieuHanh> nguoiDieuHanh, List<String> canXuLy, List<String> canhBao) {}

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

    static boolean daCoMat(ThanhVienCuocHop tv, LichHop lich, LocalDateTime now) {
        if (lich == null || tv == null || !"CO_MAT".equals(tv.getTrangThaiThamDu())
                || tv.getThoiGianRoiCuocHop() != null) return false;
        var doiChieu = tv.getThoiGianDoiChieuDiemDanh();
        return doiChieu != null && !doiChieu.isAfter(now)
                && trongGioDiemDanh(lich, doiChieu)
                && (lich.getThoiGianXacNhan() == null || !doiChieu.isBefore(lich.getThoiGianXacNhan()));
    }

    boolean laNguoiDieuHanh(CuocHop hop, Integer id) {
        var thuKy = thuKyToChuc(hop);
        return ThaoTacCuocHop.laNguoiChuTri(hop, id)
                || (thuKy != null && Objects.equals(thuKy.getNguoiDungId(), id));
    }

    BaoCao baoCao(CuocHop hop, Integer nguoiDungId, LocalDateTime now) {
        var lich = ThaoTacCuocHop.lichHienHanh(hop);
        boolean dangChuanBi = ThaoTacCuocHop.coTheLapLich(hop);
        boolean lichHopLe = ThaoTacCuocHop.coLichDaXacNhan(hop);
        boolean denGio = lichHopLe && trongGioDiemDanh(lich, now);
        List<String> canXuLy = new ArrayList<>();
        if (!dangChuanBi) canXuLy.add("Cuộc họp chưa ở bước tổ chức hoặc đã bắt đầu.");
        if (!lichHopLe) canXuLy.add("Cần lịch đã xác nhận, không có yêu cầu dời lịch đang chờ.");
        List<String> canhBao = new ArrayList<>();
        if (lichHopLe && !denGio) canhBao.add("Chưa đến thời điểm mở điểm danh (trước giờ họp 30 phút).");
        var thanhVien = thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(hop.getCuocHopId());
        NguoiDung chuTri = hop.getNguoiChuTri();
        NguoiDung thuKy = thuKyToChuc(hop);
        var nguoiDieuHanh = List.of(muc(chuTri, "Chủ trì", thanhVien, lich, now),
                muc(thuKy, "Thư ký tổ chức", thanhVien, lich, now));
        for (var muc : nguoiDieuHanh) {
            if (!muc.hoatDong()) canXuLy.add(muc.vaiTro() + " chưa được phân công hoặc tài khoản không hoạt động.");
            else if (!muc.daCoMat()) canhBao.add(muc.vaiTro() + " chưa được thư ký xác nhận có mặt.");
        }
        if (thuKy != null && !phanCong.laThuKyToChuc(hop, thuKy.getNguoiDungId())) {
            canXuLy.add("Thư ký chưa được bàn giao quyền tổ chức.");
        }
        if (chuTri != null && thuKy != null && Objects.equals(chuTri.getNguoiDungId(), thuKy.getNguoiDungId())) {
            canXuLy.add("Chủ trì và thư ký tổ chức phải là hai người khác nhau.");
        }
        boolean duocDiemDanh = dangChuanBi && denGio && phanCong.laThuKyToChuc(hop, nguoiDungId);
        return new BaoCao(canXuLy.isEmpty(), duocDiemDanh,
                lichHopLe ? mocMoDiemDanh(lich) : null, nguoiDieuHanh, List.copyOf(canXuLy), List.copyOf(canhBao));
    }

    private NguoiDieuHanh muc(NguoiDung nd, String vaiTro, List<ThanhVienCuocHop> danhSach,
            LichHop lich, LocalDateTime now) {
        if (nd == null) return new NguoiDieuHanh(null, null, vaiTro, false, false);
        var tv = danhSach.stream().filter(muc -> Objects.equals(muc.getId().getNguoiDungId(), nd.getNguoiDungId()))
                .findFirst().orElse(null);
        return new NguoiDieuHanh(nd.getNguoiDungId(), nd.getHoTen(), vaiTro,
                NguoiDungHienTaiService.dangHoatDong(nd),
                NguoiDungHienTaiService.dangHoatDong(nd) && daCoMat(tv, lich, now));
    }

    void kiemTraBatDau(CuocHop hop, Integer nguoiDungId, LocalDateTime now) {
        var baoCao = baoCao(hop, nguoiDungId, now);
        if (!baoCao.duocBatDau()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, String.join(" ", baoCao.canXuLy()));
        }
        // Không chuyển điểm danh trước giờ của người điều hành cũ sang phiên họp mới.
        var idDieuHanh = baoCao.nguoiDieuHanh().stream().map(NguoiDieuHanh::nguoiDungId).toList();
        for (var tv : thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(hop.getCuocHopId())) {
            if (tv.getThoiGianDoiChieuDiemDanh() != null
                    && tv.getThoiGianTuDiemDanh() == null && tv.getThoiGianRoiCuocHop() == null
                    && !idDieuHanh.contains(tv.getId().getNguoiDungId())) {
                tv.setTrangThaiThamDu("CHUA_DIEM_DANH");
                tv.setThoiGianDiemDanh(null);
                tv.setThoiGianDoiChieuDiemDanh(null);
            }
        }
    }
}
