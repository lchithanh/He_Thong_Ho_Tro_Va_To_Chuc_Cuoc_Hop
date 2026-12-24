package com.example.demo.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class KetLuanCuocHopJdbcRepository {
    private final JdbcClient jdbc;

    public Long demPhienBan(Integer ketLuanId) {
        return jdbc
                .sql("SELECT COUNT(*) FROM phien_ban_ket_luan WHERE ket_luan_id = :id")
                .param("id", ketLuanId)
                .query(Long.class)
                .single();
    }

    public int luuPhienBan(Integer ketLuanId, Integer nd, String tieuDe, String noiDung) {
        return jdbc
                .sql("""
                INSERT INTO phien_ban_ket_luan (ket_luan_id, nguoi_sua_id, tieu_de, noi_dung)
                VALUES (:id, :nd, :tieuDe, :noiDung)
                """)
                .param("id", ketLuanId)
                .param("nd", nd)
                .param("tieuDe", tieuDe)
                .param("noiDung", noiDung, java.sql.Types.LONGVARCHAR)
                .update();
    }
}
