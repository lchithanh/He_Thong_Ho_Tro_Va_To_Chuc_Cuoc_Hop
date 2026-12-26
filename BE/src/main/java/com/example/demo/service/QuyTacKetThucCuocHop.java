package com.example.demo.service;

import com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection.Luot;

import java.util.List;
import java.util.Objects;

/** Chỉ rút gọn danh sách hiển thị; không thay đổi trạng thái hay kết quả bỏ phiếu. */
final class QuyTacKetThucCuocHop {
    private QuyTacKetThucCuocHop() {
    }

    static List<Luot> luotCanXuLy(List<Luot> cacLuot) {
        List<String> trangThaiCanXuLy = List.of("NHAP", "DANG_MO", "CHO_PHAN_DINH");
        List<Luot> dangCho = cacLuot.stream()
                .filter(luot -> trangThaiCanXuLy.contains(luot.trangThai()))
                .toList();

        // Nếu đã có lượt phân định tiếp theo, chỉ hiển thị lượt mà chủ trì cần xử lý.
        List<Luot> hienThi = dangCho.stream()
                .filter(luot -> !daCoLuotPhanDinh(luot, dangCho))
                .toList();

        // Chuỗi tham chiếu vòng có thể làm mất hết các lượt. Khi đó vẫn phải chặn kết thúc họp.
        return hienThi.isEmpty() ? dangCho : hienThi;
    }

    private static boolean daCoLuotPhanDinh(Luot luot, List<Luot> dangCho) {
        if (!"CHO_PHAN_DINH".equals(luot.trangThai())) {
            return false;
        }
        for (Luot keTiep : dangCho) {
            if (Objects.equals(keTiep.vongTruocId(), luot.vongBauId())
                    && Objects.equals(keTiep.cuocBauId(), luot.cuocBauId())
                    && Objects.equals(keTiep.soVong(), luot.soVong())) {
                return true;
            }
        }
        return false;
    }

    static String hanhDong(String trangThai) {
        return switch (trangThai) {
        case "DANG_MO" -> "Đóng lượt bầu hoặc dừng có lý do";
        case "NHAP" -> "Mở lượt bầu hoặc dừng có lý do";
        default -> "Kiểm tra lượt phân định hoặc dừng có lý do";
        };
    }
}
