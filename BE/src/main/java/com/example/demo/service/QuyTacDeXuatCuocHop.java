package com.example.demo.service;

import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.TaoDeXuatCuocHopRequest;

/** Dùng chung quy tắc kiểm tra khi tạo, sửa và trình đề xuất. */
final class QuyTacDeXuatCuocHop {
    private QuyTacDeXuatCuocHop() {
    }

    private static final Set<String> LOAI_HINH_HOP_LE = Set.of("TRUC_TIEP", "TRUC_TUYEN");
    private static final Set<String> PHAM_VI_HOP_LE = Set
            .of("NOI_BO", "LIEN_PHONG_BAN", "TOAN_CO_QUAN", "BEN_NGOAI");

    static void kiemTraDuLieuDeXuat(
            TaoDeXuatCuocHopRequest request) {
        if (request == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thông tin đề xuất không được để trống");
        }
        kiemTraTieuDeVaLoaiHinh(request.getTieuDe(), request.getLoaiHinh());
        if (request.getThoiLuongDuKienPhut() != null && request.getThoiLuongDuKienPhut() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thời lượng dự kiến phải lớn hơn 0 phút");
        }
        if (request.getPhamViCuocHop() == null
                || !PHAM_VI_HOP_LE
                        .contains(
                                request.getPhamViCuocHop())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Phạm vi cuộc họp không hợp lệ");
        }
    }

    /** Kiểm tra các thông tin dùng để nhận diện và bố trí cuộc họp. */
    private static void kiemTraTieuDeVaLoaiHinh(String tieuDe, String loaiHinh) {
        if (tieuDe == null || tieuDe.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tiêu đề cuộc họp không được để trống");
        }
        if (tieuDe.trim().length() > 255) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tiêu đề không được vượt quá 255 ký tự");
        }
        if (loaiHinh == null || !LOAI_HINH_HOP_LE.contains(loaiHinh)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Loại hình phải là TRUC_TIEP hoặc TRUC_TUYEN");
        }
    }

}
