package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

import com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection.Luot;

/** Chỉ rút gọn danh sách hiển thị; không thay đổi trạng thái hay kết quả bỏ phiếu. */
final class QuyTacKetThucCuocHop {
    private QuyTacKetThucCuocHop() {
    }

    static List<Luot> luotCanXuLy(List<Luot> cacLuot) {
        List<String> trangThaiCanXuLy = List.of("NHAP", "DANG_MO", "CHO_PHAN_DINH");
        List<Luot> dangChoTam = new ArrayList<>();
        for (Luot luotHienTai : cacLuot) {
            if (!(trangThaiCanXuLy.contains(luotHienTai.trangThai()))) {
                continue;
            }
            dangChoTam.add(luotHienTai);
        }
        List<Luot> dangCho = Collections.unmodifiableList(dangChoTam);

        // Nếu đã có lượt phân định tiếp theo, chỉ hiển thị lượt mà chủ trì cần xử lý.
        List<Luot> hienThiTam = new ArrayList<>();
        for (Luot luotHienTai : dangCho) {
            if (daCoLuotPhanDinh(luotHienTai, dangCho)) {
                continue;
            }
            hienThiTam.add(luotHienTai);
        }
        List<Luot> hienThi = Collections.unmodifiableList(hienThiTam);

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
