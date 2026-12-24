package com.example.demo.repository;

import com.example.demo.dto.response.KhoHoSoResponses.LanTai;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class KhoHoSoRepository {
    private final JdbcClient jdbc;

    public int ghiNhatKy(Integer nd, String hanhDong, Integer hop, String ten) {
        return jdbc.sql("""
                INSERT INTO nhat_ky_he_thong(nguoi_dung_id,hanh_dong,doi_tuong,doi_tuong_id,chi_tiet)
                VALUES(?,?,'KHO_HO_SO',?,JSON_OBJECT('ten',?))
                """).params(nd, hanhDong, hop, ten).update();
    }

    public List<LanTai> lichSuTai(Integer hop, Integer nd) {
        return jdbc
                .sql("""
                SELECT hanh_dong, JSON_UNQUOTE(JSON_EXTRACT(chi_tiet,'$.ten')), ngay_tao
                FROM nhat_ky_he_thong
                WHERE doi_tuong='KHO_HO_SO' AND doi_tuong_id=? AND nguoi_dung_id=?
                ORDER BY nhat_ky_id DESC LIMIT 50
                """)
                .params(hop, nd)
                .query(
                        (rs, i) -> new LanTai(
                                rs.getString(1),
                                rs.getString(2),
                                rs.getTimestamp(3).toLocalDateTime()))
                .list();
    }
}
