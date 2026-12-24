package com.example.demo.service;

import com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection.Luot;

import java.util.List;
import java.util.Objects;

/** Chỉ rút gọn danh sách hiển thị; không thay đổi trạng thái hay kết quả bỏ phiếu. */
final class QuyTacKetThucCuocHop {
    private QuyTacKetThucCuocHop() {
    }

    static List<Luot> luotCanXuLy(List<Luot> cacLuot) {
        var ds = cacLuot
                .stream()
                .filter(
                        l -> List
                                .of("NHAP", "DANG_MO", "CHO_PHAN_DINH")
                                .contains(l.trangThai()))
                .toList();
        var rutGon = ds
                .stream()
                .filter(
                        l -> !"CHO_PHAN_DINH".equals(l.trangThai())
                                || ds
                                        .stream()
                                        .noneMatch(
                                                con -> Objects
                                                        .equals(con.vongTruocId(), l.vongBauId())
                                                        && Objects
                                                                .equals(
                                                                        con.cuocBauId(),
                                                                        l.cuocBauId())
                                                        && Objects
                                                                .equals(con.soVong(), l.soVong())))
                .toList();
        // Nếu dữ liệu bất thường tạo chuỗi vòng lặp, không cho qua vì danh sách rỗng.
        return rutGon.isEmpty() ? ds : rutGon;
    }

    static String hanhDong(String trangThai) {
        return switch (trangThai) {
        case "DANG_MO" -> "Đóng lượt bầu hoặc dừng có lý do";
        case "NHAP" -> "Mở lượt bầu hoặc dừng có lý do";
        default -> "Kiểm tra lượt phân định hoặc dừng có lý do";
        };
    }
}
