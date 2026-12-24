package com.example.demo.service;

import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.entity.*;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PhanQuyenPheDuyetService {
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final KhachMoiCuocHopRepository khachMoiCuocHopRepository;

    void kiemTraNguoiDuyet(YeuCauPheDuyet yc, Integer nguoiId) {
        kiemTraDanhTinhVaCapDuyet(yc, nguoiId);
        if (!dangChoDungCapDuyet(yc)) {
            throw loi(HttpStatus.CONFLICT, "Hồ sơ chưa được trình đến đúng bước phê duyệt");
        }
    }

    boolean dangChoDungCapDuyet(YeuCauPheDuyet yc) {
        String buoc = buocChoNguoiDuyet(yc);
        return buoc != null && buoc.equals(yc.getCuocHop().getBuocXuLyHienTai());
    }

    String buocChoNguoiDuyet(YeuCauPheDuyet yc) {
        return switch (Objects.toString(yc.getCapPheDuyet(), "")) {
        case "TRUONG_PHONG" -> "CHO_TRUONG_PHONG";
        case "LANH_DAO" -> "CHO_LANH_DAO";
        default -> null;
        };
    }

    void kiemTraDanhTinhVaCapDuyet(YeuCauPheDuyet yc, Integer nguoiId) {
        if (yc.getNguoiDuyet() == null
                || !Objects.equals(nguoiId, yc.getNguoiDuyet().getNguoiDungId())) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không phải người được chỉ định duyệt yêu cầu này");
        }
        CuocHop ch = yc.getCuocHop();
        if ("TRUONG_PHONG".equals(yc.getCapPheDuyet())) {
            boolean canTrinhCapTren = QuyTacDuyetKeHoach
                    .canTrinhCapTren(
                            phanQuyenCuocHopService
                                    .coVaiTro(ch.getNguoiDeXuat().getNguoiDungId(), "LANH_DAO"),
                            ch.getPhamViCuocHop(),
                            coKhachNgoai(ch));
            if (canTrinhCapTren) {
                if (!ThaoTacCuocHop.laNguoiDeXuat(ch, nguoiId)
                        || !phanQuyenCuocHopService.laTruongPhong(nguoiId)) {
                    throw loi(
                            HttpStatus.FORBIDDEN,
                            "Chỉ trưởng phòng đề xuất được đồng ý chuyển hồ sơ lên cấp trên");
                }
            } else {
                kiemTraTruongPhongNoiBo(ch, nguoiId);
            }
        } else if ("LANH_DAO".equals(yc.getCapPheDuyet())) {
            if (!phanQuyenCuocHopService.coVaiTro(nguoiId, "LANH_DAO")) {
                throw loi(HttpStatus.FORBIDDEN, "Người duyệt không còn vai trò lãnh đạo");
            }
        } else
            throw loi(HttpStatus.CONFLICT, "Yêu cầu cũ chưa có cấp duyệt, cần rà soát chuyển đổi");
    }

    void kiemTraTruongPhongNoiBo(CuocHop ch, Integer nguoiId) {
        if (!ThaoTacCuocHop.laCuocHopNoiBo(ch)
                || coKhachNgoai(ch)
                || ch.getPhongBanChuTri() == null
                || !ThaoTacCuocHop.laNguoiDeXuat(ch, nguoiId)
                || phanQuyenCuocHopService.coVaiTro(nguoiId, "LANH_DAO")
                || !phanQuyenCuocHopService
                        .laTruongPhongCuaPhongBan(
                                nguoiId,
                                ch.getPhongBanChuTri().getPhongBanId())) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Trưởng phòng chỉ duyệt nội bộ phòng mình, không có khách ngoài");
        }
    }

    boolean coKhachNgoai(CuocHop ch) {
        return Boolean.TRUE.equals(ch.getCoKhachMoiBenNgoai())
                || khachMoiCuocHopRepository
                        .existsByCuocHop_CuocHopIdAndTrangThaiMoiNot(
                                ch.getCuocHopId(),
                                "DA_HUY");
    }

    void kiemTraThuKyNhan(YeuCauPheDuyet yc, Integer nguoiId) {
        if (yc.getThuKyTiepNhan() == null
                || !Objects.equals(nguoiId, yc.getThuKyTiepNhan().getNguoiDungId())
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
