package com.example.demo.ai.repository;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.support.GeneratedKeyHolder;

@Repository
public class AiKetQuaPhanTichRepository {
    private final JdbcClient jdbc;
    public AiKetQuaPhanTichRepository(JdbcClient jdbc) { this.jdbc = jdbc; }

    @Transactional
    public int luu(int hopId, int userId, String input, String output) {
        var key = new GeneratedKeyHolder();
        int rows = jdbc.sql("""
            INSERT INTO ket_qua_xu_ly_ai
            (cuoc_hop_id, nguoi_yeu_cau_id, loai_xu_ly, noi_dung_dau_vao,
             ket_qua_dau_ra, trang_thai, thoi_gian_ket_thuc)
            VALUES (:hop, :user, 'PHAN_TICH_PHIEN_AM', :input, :output,
                    'HOAN_THANH', CURRENT_TIMESTAMP)
            """).param("hop", hopId).param("user", userId)
            .param("input", input).param("output", output)
            .update(key, "ket_qua_ai_id");
        if (rows != 1 || key.getKey() == null) throw new IllegalStateException("Khong luu duoc ket qua AI");
        return key.getKey().intValue();
    }
}
