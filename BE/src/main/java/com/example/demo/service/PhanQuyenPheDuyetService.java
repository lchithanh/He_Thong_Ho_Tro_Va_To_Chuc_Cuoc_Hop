package com.example.demo.service;

import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.*;
import com.example.demo.repository.KhachMoiCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Đối chiếu người đang thao tác với cấp duyệt và bước xử lý đang chờ. */
@Service
@RequiredArgsConstructor
public class PhanQuyenPheDuyetService {
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final KhachMoiCuocHopRepository khachMoiCuocHopRepository;

    void kiemTraNguoiDuyet(YeuCauPheDuyet yeuCauPheDuyet, Integer nguoiId) {
        kiemTraDanhTinhVaCapDuyet(yeuCauPheDuyet, nguoiId);
        if (!dangChoDungCapDuyet(yeuCauPheDuyet)) {
            throw loi(HttpStatus.CONFLICT, "Hồ sơ chưa được trình đến đúng bước phê duyệt");
        }
    }

    boolean dangChoDungCapDuyet(YeuCauPheDuyet yeuCauPheDuyet) {
        String buoc = buocChoNguoiDuyet(yeuCauPheDuyet);
        return buoc != null && buoc.equals(yeuCauPheDuyet.getCuocHop().getBuocXuLyHienTai());
    }

    String buocChoNguoiDuyet(YeuCauPheDuyet yeuCauPheDuyet) {
        return switch (Objects.toString(yeuCauPheDuyet.getCapPheDuyet(), "")) {
        case "TRUONG_PHONG" -> "CHO_TRUONG_PHONG";
        case "LANH_DAO" -> "CHO_LANH_DAO";
        default -> null;
        };
    }

    void kiemTraDanhTinhVaCapDuyet(YeuCauPheDuyet yeuCauPheDuyet, Integer nguoiId) {
        if (yeuCauPheDuyet.getNguoiDuyet() == null
                || !Objects.equals(nguoiId, yeuCauPheDuyet.getNguoiDuyet().getNguoiDungId())) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không phải người được chỉ định duyệt yêu cầu này");
        }
        CuocHop cuocHop = yeuCauPheDuyet.getCuocHop();
        if ("TRUONG_PHONG".equals(yeuCauPheDuyet.getCapPheDuyet())) {
            boolean canTrinhCapTren = QuyTacDuyetKeHoach
                    .canTrinhCapTren(
                            phanQuyenCuocHopService
                                    .coVaiTro(cuocHop.getNguoiDeXuat().getNguoiDungId(), "LANH_DAO"),
                            cuocHop.getPhamViCuocHop(),
                            coKhachNgoai(cuocHop));
            if (canTrinhCapTren) {
                if (!ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiId)
                        || !phanQuyenCuocHopService.laTruongPhong(nguoiId)) {
                    throw loi(
                            HttpStatus.FORBIDDEN,
                            "Chỉ trưởng phòng đề xuất được đồng ý chuyển hồ sơ lên cấp trên");
                }
            } else {
                kiemTraTruongPhongNoiBo(cuocHop, nguoiId);
            }
        } else if ("LANH_DAO".equals(yeuCauPheDuyet.getCapPheDuyet())) {
            if (!phanQuyenCuocHopService.coVaiTro(nguoiId, "LANH_DAO")) {
                throw loi(HttpStatus.FORBIDDEN, "Người duyệt không còn vai trò lãnh đạo");
            }
        } else
            throw loi(HttpStatus.CONFLICT, "Yêu cầu cũ chưa có cấp duyệt, cần rà soát chuyển đổi");
    }

    void kiemTraTruongPhongNoiBo(CuocHop cuocHop, Integer nguoiId) {
        if (!ThaoTacCuocHop.laCuocHopNoiBo(cuocHop)
                || coKhachNgoai(cuocHop)
                || cuocHop.getPhongBanChuTri() == null
                || !ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiId)
                || phanQuyenCuocHopService.coVaiTro(nguoiId, "LANH_DAO")
                || !phanQuyenCuocHopService
                        .laTruongPhongCuaPhongBan(
                                nguoiId,
                                cuocHop.getPhongBanChuTri().getPhongBanId())) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Trưởng phòng chỉ duyệt nội bộ phòng mình, không có khách ngoài");
        }
    }

    boolean coKhachNgoai(CuocHop cuocHop) {
        return Boolean.TRUE.equals(cuocHop.getCoKhachMoiBenNgoai())
                || khachMoiCuocHopRepository
                        .existsByCuocHop_CuocHopIdAndTrangThaiMoiNot(
                                cuocHop.getCuocHopId(),
                                "DA_HUY");
    }

    void kiemTraThuKyNhan(YeuCauPheDuyet yeuCauPheDuyet, Integer nguoiId) {
        if (yeuCauPheDuyet.getThuKyTiepNhan() == null
                || !Objects.equals(nguoiId, yeuCauPheDuyet.getThuKyTiepNhan().getNguoiDungId())
                || !phanQuyenCuocHopService.coVaiTro(nguoiId, "THU_KY")) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ người được phân công rà soát mới được xử lý hồ sơ");
        }
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
