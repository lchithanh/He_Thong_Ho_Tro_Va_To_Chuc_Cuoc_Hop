package com.example.demo.service;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DiemDanhCuocHopService {
    private final CuocHopRepository cuocHopRepository;
    private final ThanhVienCuocHopRepository thanhVienCuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final DieuKienBatDauService dieuKienBatDau;

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LocalDateTime thamGiaCuocHop(Integer cuocHopId, Integer nguoiDungId) {
        NguoiDung nguoiDung = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không đang diễn ra");
        }

        ThanhVienCuocHopId id = taoId(cuocHopId, nguoiDungId);
        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository.findByIdForUpdate(id).orElse(null);
        boolean laChuTri = ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId);
        boolean laThuKy = phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, nguoiDungId);
        if (!laChuTri && !laThuKy && !coLoiMoiHopLe(thanhVien)) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không thuộc cuộc họp này");
        }

        boolean themMoi = thanhVien == null;
        if (themMoi) {
            thanhVien = taoThanhVienDieuHanh(cuocHop, nguoiDung, id,
                    laChuTri ? "CHU_TRI" : "THU_KY_CUOC_HOP");
        }
        if (thanhVien.getThoiGianRoiCuocHop() != null) {
            throw loi(HttpStatus.CONFLICT, "Bạn đã được ghi nhận rời cuộc họp");
        }
        if (thanhVien.getThoiGianTuDiemDanh() != null) {
            return thanhVien.getThoiGianTuDiemDanh();
        }

        LocalDateTime bayGio = LocalDateTime.now();
        xacNhanKhiCoMat(thanhVien, bayGio);
        thanhVien.setThoiGianTuDiemDanh(bayGio);
        if (thanhVien.getThoiGianDoiChieuDiemDanh() == null
                && !"VANG_MAT".equals(thanhVien.getTrangThaiThamDu())) {
            thanhVien.setTrangThaiThamDu("CO_MAT");
            if (thanhVien.getThoiGianDiemDanh() == null) thanhVien.setThoiGianDiemDanh(bayGio);
        }
        if (themMoi) thanhVienCuocHopRepository.themMoi(thanhVien);
        capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDungId);
        return bayGio;
    }


    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void diemDanhThanhVien(Integer cuocHopId, Integer nguoiDuocDiemDanhId,
            Integer thuKyId, boolean coMat) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop ch = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        boolean truocHop = !ThaoTacCuocHop.dangDienRa(ch);
        LocalDateTime bayGio = LocalDateTime.now();
        if (truocHop && (!ThaoTacCuocHop.coTheLapLich(ch)
                || !ThaoTacCuocHop.coLichDaXacNhan(ch)
                || !DieuKienBatDauService.trongGioDiemDanhTruocHop(ThaoTacCuocHop.lichHienHanh(ch), bayGio)
                || !phanCongXuLyKeHoachService.laThuKyToChuc(ch, thuKyId))) {
            throw loi(HttpStatus.CONFLICT, "Chỉ điểm danh trước họp từ 30 phút trước giờ họp đã xác nhận");
        }
        var id = taoId(cuocHopId, nguoiDuocDiemDanhId);
        ThanhVienCuocHop tv = thanhVienCuocHopRepository.findByIdForUpdate(id).orElse(null);
        boolean themMoi = tv == null;
        if (!dieuKienBatDau.laNguoiDieuHanh(ch, nguoiDuocDiemDanhId)
                && !coLoiMoiHopLe(tv)) {
            throw loi(HttpStatus.FORBIDDEN, "Người này không có lời mời còn hiệu lực");
        }
        if (themMoi) {
            if (!truocHop) throw loi(HttpStatus.NOT_FOUND, "Người dùng không thuộc cuộc họp");
            NguoiDung nd = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDuocDiemDanhId);
            tv = taoThanhVienDieuHanh(ch, nd, id,
                    ThaoTacCuocHop.laNguoiChuTri(ch, nguoiDuocDiemDanhId) ? "CHU_TRI" : "THU_KY_CUOC_HOP");
        } else if (truocHop) {
            nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDuocDiemDanhId);
        }

        var truoc = dieuKienBatDau.truocThayDoiThamDu(ch, thuKyId);
        if (coMat && tv.getThoiGianRoiCuocHop() != null) {
            throw loi(HttpStatus.CONFLICT, "Thành viên đã rời cuộc họp; không ghi đè lượt tham dự");
        }
        if (coMat) xacNhanKhiCoMat(tv, bayGio);
        String trangThai = coMat ? "CO_MAT" : "VANG_MAT";
        if (!coMat && tv.getThoiGianRoiCuocHop() != null) {
            throw loi(HttpStatus.CONFLICT,
                    "Thành viên đã được ghi nhận rời sớm và vẫn được tính là đã tham dự");
        }
        if (truocHop || !trangThai.equals(tv.getTrangThaiThamDu()) || tv.getThoiGianDiemDanh() == null) {
            tv.setTrangThaiThamDu(trangThai);
            tv.setThoiGianDiemDanh(bayGio);
        }
        tv.setThoiGianDoiChieuDiemDanh(bayGio);
        if (themMoi) thanhVienCuocHopRepository.themMoi(tv);
        dieuKienBatDau.ghiNhanGiamTyLe(ch, truoc, thuKyId);
        capNhatRealtime.baoNguoiPhuTrach(ch, nguoiDuocDiemDanhId);
    }


    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void ghiNhanRoiSom(Integer cuocHopId, Integer nguoiDungId, Integer thuKyId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);

        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);

        if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(HttpStatus.CONFLICT,
                    "Chỉ ghi nhận rời sớm khi cuộc họp đang diễn ra");
        }

        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDungId))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND,
                        "Người dùng không thuộc cuộc họp"));

        if (!"CO_MAT".equals(thanhVien.getTrangThaiThamDu())) {
            throw loi(HttpStatus.CONFLICT,
                    "Chỉ ghi nhận rời sớm cho thành viên đã điểm danh có mặt");
        }

        if (thanhVien.getThoiGianRoiCuocHop() == null) {
            var truoc = dieuKienBatDau.truocThayDoiThamDu(cuocHop, thuKyId);
            thanhVien.setThoiGianRoiCuocHop(LocalDateTime.now());
            dieuKienBatDau.ghiNhanGiamTyLe(cuocHop, truoc, thuKyId);
            capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDungId);
        }
    }


    private static void xacNhanKhiCoMat(ThanhVienCuocHop tv, LocalDateTime now) {
        if ("THAM_DU".equals(tv.getVaiTroTaiCuocHop()) && "CHO_PHAN_HOI".equals(tv.getTrangThaiMoi())) {
            tv.setLoaiPhanHoi("XAC_NHAN");
            tv.setLyDoPhanHoi(null);
            tv.setThoiGianPhanHoi(now);
            tv.setPhienBanLoiMoi(tv.getPhienBanLoiMoi() + 1);
        }
        tv.setTrangThaiMoi("DA_XAC_NHAN");
    }

    private static boolean coLoiMoiHopLe(ThanhVienCuocHop thanhVien) {
        return thanhVien != null && "THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop()) && ("DA_XAC_NHAN".equals(thanhVien.getTrangThaiMoi())
                || "CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi()));
    }

    private ThanhVienCuocHop taoThanhVienDieuHanh(
            CuocHop cuocHop, NguoiDung nguoiDung, ThanhVienCuocHopId id, String vaiTro) {
        ThanhVienCuocHop thanhVien = new ThanhVienCuocHop();
        thanhVien.setId(id);
        thanhVien.setCuocHop(cuocHop);
        thanhVien.setNguoiDung(nguoiDung);
        thanhVien.setVaiTroTaiCuocHop(vaiTro);
        thanhVien.setTrangThaiMoi("DA_XAC_NHAN");
        return thanhVien;
    }

    private void kiemTraThuKy(Integer cuocHopId, Integer thuKyId) {
        if (!phanQuyenCuocHopService.laThuKyDuocPhanCong(cuocHopId, thuKyId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký đang phụ trách được thực hiện thao tác này");
        }
    }

    private CuocHop khoaCuocHop(Integer id) {
        if (id == null) throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp");
        return cuocHopRepository.findByIdForUpdate(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
    }

    private ThanhVienCuocHopId taoId(Integer cuocHopId, Integer nguoiDungId) {
        if (cuocHopId == null || nguoiDungId == null) throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp hoặc người dùng");
        ThanhVienCuocHopId id = new ThanhVienCuocHopId();
        id.setCuocHopId(cuocHopId); id.setNguoiDungId(nguoiDungId);
        return id;
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
