package com.example.demo.repository;

import com.example.demo.dto.response.LichSuTroLyResponses.Lan;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class LichSuTroLyRepository {
    private final JdbcClient jdbc;

    public int ghi(Integer hop, Integer nd, String loaiXuLy, String ma, String noiDung) {
        return jdbc.sql("""
            INSERT INTO ket_qua_xu_ly_ai
            (cuoc_hop_id, nguoi_yeu_cau_id, loai_xu_ly, noi_dung_dau_vao, ket_qua_dau_ra, trang_thai, thoi_gian_ket_thuc)
            VALUES (?, ?, ?, ?, ?, 'HOAN_THANH', CURRENT_TIMESTAMP)
            """).params(hop, nd, loaiXuLy, ma, noiDung).update();
    }

    public List<Lan> layLichSu(Integer hop, Integer nd, String loaiXuLy) {
        return jdbc
                .sql("""
            SELECT ket_qua_ai_id, ngay_tao, noi_dung_dau_vao, ket_qua_dau_ra
            FROM ket_qua_xu_ly_ai
            WHERE cuoc_hop_id=? AND nguoi_yeu_cau_id=? AND loai_xu_ly=? AND trang_thai='HOAN_THANH'
            ORDER BY ket_qua_ai_id DESC LIMIT 5
            """)
                .params(hop, nd, loaiXuLy)
                .query(
                        (rs, i) -> new Lan(
                                rs.getInt(1),
                                rs.getTimestamp(2).toLocalDateTime(),
                                rs.getString(3),
                                rs.getString(4)))
                .list();
    }
}
