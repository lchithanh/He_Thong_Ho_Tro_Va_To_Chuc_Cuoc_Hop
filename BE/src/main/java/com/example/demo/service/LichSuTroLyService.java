package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class LichSuTroLyService {
    private final JdbcClient jdbc;

    public record Lan(int id, LocalDateTime lucTao, String maNguon, String noiDung) {}

    private static String loaiXuLy(String loai) {
        return switch (loai) {
            case "bien-ban" -> "DU_THAO_BIEN_BAN";
            case "ket-luan" -> "DU_THAO_KET_LUAN";
            default -> throw new IllegalArgumentException("Loại dự thảo không hợp lệ");
        };
    }

    void ghi(int hop, int nd, String loai, String ma, String noiDung) {
        jdbc.sql("""
            INSERT INTO ket_qua_xu_ly_ai
            (cuoc_hop_id, nguoi_yeu_cau_id, loai_xu_ly, noi_dung_dau_vao, ket_qua_dau_ra, trang_thai, thoi_gian_ket_thuc)
            VALUES (?, ?, ?, ?, ?, 'HOAN_THANH', CURRENT_TIMESTAMP)
            """).params(hop, nd, loaiXuLy(loai), ma, noiDung).update();
    }

    List<Lan> xem(int hop, int nd, String loai) {
        return jdbc.sql("""
            SELECT ket_qua_ai_id, ngay_tao, noi_dung_dau_vao, ket_qua_dau_ra
            FROM ket_qua_xu_ly_ai
            WHERE cuoc_hop_id=? AND nguoi_yeu_cau_id=? AND loai_xu_ly=? AND trang_thai='HOAN_THANH'
            ORDER BY ket_qua_ai_id DESC LIMIT 5
            """).params(hop, nd, loaiXuLy(loai))
                .query((rs,i) -> new Lan(rs.getInt(1),rs.getTimestamp(2).toLocalDateTime(),rs.getString(3),rs.getString(4))).list();
    }
}
