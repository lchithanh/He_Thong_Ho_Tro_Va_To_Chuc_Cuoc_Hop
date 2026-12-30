package com.example.demo.service;

import java.util.LinkedHashSet;
import java.util.List;
import java.time.LocalDateTime;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.DieuKienBatDauResponses;
import com.example.demo.dto.response.NhatKyThamDuResponses;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Theo dõi có mặt, rời sớm và quay lại để giữ đúng lịch sử tham dự của từng người. */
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
    private final NhatKyThamDuService nhatKyThamDu;

    private final ThongBaoService thongBao;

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
            thanhVien = taoThanhVienDieuHanh(
                    cuocHop,
                    nguoiDung,
                    id,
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
            if (thanhVien.getThoiGianDiemDanh() == null) {
                thanhVien.setThoiGianDiemDanh(bayGio);
            }
        }
        if ("VANG_MAT".equals(thanhVien.getTrangThaiThamDu())) {
            var giao = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
            NguoiDung thuKy = giao != null && giao.getThuKyBanGiao() != null
                    ? giao.getThuKyBanGiao() : phanCongXuLyKeHoachService.layThuKyCuocHop(cuocHop);
            if (thuKy != null) thongBao.gui(cuocHop, nguoiDungId, "DOI_CHIEU_DIEM_DANH",
                    "Cần đối chiếu điểm danh", nguoiDung.getHoTen() + " đã tự điểm danh sau khi được đánh vắng tại "
                            + cuocHop.getTieuDe(), thuKy);
        }
        if (themMoi) {
            thanhVienCuocHopRepository.themMoi(thanhVien);
        }
        nhatKyThamDu.ghi(cuocHopId,
                        nguoiDungId,
                        nguoiDungId,
                        nguoiDung,
                        thanhVien,
                        "TU_DIEM_DANH",
                        bayGio,
                        null);
        capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDungId);
        return bayGio;
    }

    // Chỉ xác nhận những người thư ký đã thấy. Không ghi đè lượt đánh vắng hoặc rời sớm.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public int xacNhanTuDiemDanh(Integer hopId, Integer thuKyId, List<Integer> danhSach) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop hop = khoaCuocHop(hopId);
        kiemTraThuKy(hopId, thuKyId);
        if (!ThaoTacCuocHop.dangDienRa(hop)) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không đang diễn ra");
        }
        int soLuong = 0;
        for (Integer id : new LinkedHashSet<>(danhSach)) {
            if (id == null) continue;
            ThanhVienCuocHop tv = thanhVienCuocHopRepository.findByIdForUpdate(taoId(hopId, id)).orElse(null);
            if (tv == null || tv.getThoiGianTuDiemDanh() == null || tv.getThoiGianDoiChieuDiemDanh() != null
                    || tv.getThoiGianRoiCuocHop() != null || !"CO_MAT".equals(tv.getTrangThaiThamDu())) continue;
            diemDanhThanhVien(hopId, id, thuKyId, true);
            soLuong++;
        }
        return soLuong;
    }

    /** Đối chiếu thời gian và quyền của thư ký trước khi ghi trạng thái tham dự. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void diemDanhThanhVien(
            Integer cuocHopId,
            Integer nguoiDuocDiemDanhId,
            Integer thuKyId,
            boolean coMat) {
        NguoiDung thuKy = nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        boolean truocHop = !ThaoTacCuocHop.dangDienRa(cuocHop);
        LocalDateTime bayGio = LocalDateTime.now();
        if (truocHop
                && (!ThaoTacCuocHop.coTheLapLich(cuocHop)
                        || !ThaoTacCuocHop.coLichDaXacNhan(cuocHop)
                        || !DieuKienBatDauService
                                .trongGioDiemDanhTruocHop(ThaoTacCuocHop.lichHienHanh(cuocHop), bayGio)
                        || !phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, thuKyId))) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ điểm danh trước họp từ 30 phút trước giờ họp đã xác nhận");
        }
        ThanhVienCuocHopId id = taoId(cuocHopId, nguoiDuocDiemDanhId);
        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository.findByIdForUpdate(id).orElse(null);
        boolean themMoi = thanhVien == null;
        if (!dieuKienBatDau.laNguoiDieuHanh(cuocHop, nguoiDuocDiemDanhId)
                && !coLoiMoiHopLe(thanhVien)) {
            throw loi(HttpStatus.FORBIDDEN, "Người này không có lời mời còn hiệu lực");
        }
        if (themMoi) {
            NguoiDung nguoiDuocDiemDanh = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDuocDiemDanhId);
            thanhVien = taoThanhVienDieuHanh(
                    cuocHop,
                    nguoiDuocDiemDanh,
                    id,
                    ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDuocDiemDanhId)
                            ? "CHU_TRI"
                            : "THU_KY_CUOC_HOP");
        } else {
            nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDuocDiemDanhId);
        }

        DieuKienBatDauResponses.BaoCao thamDuTruocKhiSua = dieuKienBatDau.truocThayDoiThamDu(cuocHop, thuKyId);
        if (coMat && thanhVien.getThoiGianRoiCuocHop() != null) {
            throw loi(HttpStatus.CONFLICT, "Thành viên đã rời cuộc họp; không ghi đè lượt tham dự");
        }
        boolean canGhiNhatKy = truocHop
                || thanhVien.getThoiGianDoiChieuDiemDanh() == null
                || !Objects.equals(thanhVien.getTrangThaiThamDu(), coMat ? "CO_MAT" : "VANG_MAT");
        if (coMat) {
            xacNhanKhiCoMat(thanhVien, bayGio);
        }
        String trangThai = coMat ? "CO_MAT" : "VANG_MAT";
        // Người rời sớm vẫn có lịch sử tham dự nên không thể chuyển thành vắng mặt.
        if (!coMat && thanhVien.getThoiGianRoiCuocHop() != null) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Thành viên đã được ghi nhận rời sớm và vẫn được tính là đã tham dự");
        }
        if (truocHop
                || !trangThai.equals(thanhVien.getTrangThaiThamDu())
                || thanhVien.getThoiGianDiemDanh() == null) {
            thanhVien.setTrangThaiThamDu(trangThai);
            thanhVien.setThoiGianDiemDanh(bayGio);
        }
        thanhVien.setThoiGianDoiChieuDiemDanh(bayGio);
        if (themMoi) {
            thanhVienCuocHopRepository.themMoi(thanhVien);
        }
        if (canGhiNhatKy) {
            nhatKyThamDu.ghi(cuocHopId,
                            nguoiDuocDiemDanhId,
                            thuKyId,
                            thuKy,
                            thanhVien,
                            coMat ? "XAC_NHAN_CO_MAT" : "GHI_VANG",
                            bayGio,
                            null);
        }
        dieuKienBatDau.ghiNhanGiamTyLe(cuocHop, thamDuTruocKhiSua, thuKyId);
        capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDuocDiemDanhId);
    }

    /** Lưu mốc rời phòng để vẫn phân biệt người từng tham dự với người vắng mặt. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void ghiNhanRoiSom(Integer cuocHopId, Integer nguoiDungId, Integer thuKyId) {
        NguoiDung actor = nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);

        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);

        if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ ghi nhận rời sớm khi cuộc họp đang diễn ra");
        }

        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDungId))
                .orElseThrow(
                        () -> loi(
                                HttpStatus.NOT_FOUND,
                                "Người dùng không thuộc cuộc họp"));

        kiemTraThanhPhanHienHanh(cuocHop, thanhVien, nguoiDungId);
        if (!"CO_MAT".equals(thanhVien.getTrangThaiThamDu())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ ghi nhận rời sớm cho thành viên đã điểm danh có mặt");
        }

        if (thanhVien.getThoiGianRoiCuocHop() == null) {
            DieuKienBatDauResponses.BaoCao truoc = dieuKienBatDau.truocThayDoiThamDu(cuocHop, thuKyId);
            LocalDateTime bayGio = LocalDateTime.now();
            thanhVien.setThoiGianRoiCuocHop(bayGio);
            nhatKyThamDu.ghi(cuocHopId,
                            nguoiDungId,
                            thuKyId,
                            actor,
                            thanhVien,
                            "ROI_SOM",
                            bayGio,
                            null);
            dieuKienBatDau.ghiNhanGiamTyLe(cuocHop, truoc, thuKyId);
            capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDungId);
        }
    }

    /** Cập nhật người đã rời sớm khi họ quay lại cuộc họp. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void ghiNhanQuayLai(Integer cuocHopId, Integer nguoiDungId, Integer thuKyId) {
        NguoiDung actor = nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Chỉ ghi nhận quay lại khi cuộc họp đang diễn ra");
        }
        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDungId))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Người dùng không thuộc cuộc họp"));
        kiemTraThanhPhanHienHanh(cuocHop, thanhVien, nguoiDungId);
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        if (!"CO_MAT".equals(thanhVien.getTrangThaiThamDu()) || thanhVien.getThoiGianRoiCuocHop() == null) {
            throw loi(HttpStatus.CONFLICT, "Thành viên chưa được ghi nhận rời sớm");
        }
        LocalDateTime bayGio = LocalDateTime.now();
        // Giữ lần điểm danh đầu tiên. Mốc rời họp trước được lưu trong nhật ký kể cả hồ sơ cũ.
        LocalDateTime roiLuc = thanhVien.getThoiGianRoiCuocHop();
        thanhVien.setThoiGianRoiCuocHop(null);
        thanhVien.setThoiGianDoiChieuDiemDanh(bayGio);
        nhatKyThamDu.ghi(cuocHopId, nguoiDungId, thuKyId, actor, thanhVien, "QUAY_LAI", bayGio, roiLuc);
        capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDungId);
    }

    @Transactional(readOnly = true)
    public List<NhatKyThamDuResponses.Moc> layNhatKyThamDu(
            Integer cuocHopId,
            Integer actorId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(actorId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!dieuKienBatDau.laNguoiDieuHanh(cuocHop, actorId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì và thư ký tổ chức được xem nhật ký tham dự");
        }
        return nhatKyThamDu.lay(cuocHopId);
    }

    private void kiemTraThanhPhanHienHanh(CuocHop cuocHop, ThanhVienCuocHop thanhVien, Integer id) {
        if (!dieuKienBatDau.laNguoiDieuHanh(cuocHop, id) && !coLoiMoiHopLe(thanhVien)) {
            throw loi(HttpStatus.FORBIDDEN, "Người này không thuộc thành phần tham dự hiện hành");
        }
    }

    private static void xacNhanKhiCoMat(ThanhVienCuocHop thanhVien, LocalDateTime thoiDiemHienTai) {
        if ("THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop())
                && "CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi())) {
            thanhVien.setLoaiPhanHoi("XAC_NHAN");
            thanhVien.setLyDoPhanHoi(null);
            thanhVien.setThoiGianPhanHoi(thoiDiemHienTai);
            thanhVien.setPhienBanLoiMoi(thanhVien.getPhienBanLoiMoi() + 1);
        }
        thanhVien.setTrangThaiMoi("DA_XAC_NHAN");
    }

    private static boolean coLoiMoiHopLe(ThanhVienCuocHop thanhVien) {
        return thanhVien != null
                && "THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop())
                && ("DA_XAC_NHAN".equals(thanhVien.getTrangThaiMoi())
                        || "CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi()));
    }

    private ThanhVienCuocHop taoThanhVienDieuHanh(
            CuocHop cuocHop,
            NguoiDung nguoiDung,
            ThanhVienCuocHopId id,
            String vaiTro) {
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
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký đang phụ trách được thực hiện thao tác này");
        }
    }

    private CuocHop khoaCuocHop(Integer id) {
        if (id == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp");
        }
        return cuocHopRepository
                .findByIdForUpdate(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
    }

    private ThanhVienCuocHopId taoId(Integer cuocHopId, Integer nguoiDungId) {
        if (cuocHopId == null || nguoiDungId == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp hoặc người dùng");
        }
        ThanhVienCuocHopId id = new ThanhVienCuocHopId();
        id.setCuocHopId(cuocHopId);
        id.setNguoiDungId(nguoiDungId);
        return id;
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
