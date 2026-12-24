package com.example.demo.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class NghiQuyetRepository {
    private final JdbcClient jdbc;

    public int tao(
            Integer cuocHopId,
            Integer chaId,
            Integer cap,
            String tieuDe,
            Integer taiLieuId,
            KeyHolder khoa) {
        return jdbc
                .sql("""
                INSERT INTO nghi_quyet (cuoc_hop_id, nghi_quyet_cha_id, cap, tieu_de, noi_dung, tai_lieu_id)
                VALUES (:hop, :cha, :cap, :tieuDe, '', :taiLieuId)
                """)
                .param("hop", cuocHopId)
                .param("cha", chaId, java.sql.Types.INTEGER)
                .param("cap", cap)
                .param("tieuDe", tieuDe)
                .param("taiLieuId", taiLieuId)
                .update(khoa, "nghi_quyet_id");
    }
}
