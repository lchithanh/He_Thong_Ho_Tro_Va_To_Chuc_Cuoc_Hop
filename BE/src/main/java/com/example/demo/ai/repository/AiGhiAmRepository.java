package com.example.demo.ai.repository;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

@Repository
public class AiGhiAmRepository {
    private final JdbcClient jdbc;

    public AiGhiAmRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public record GhiAm(
            int ghiAmId,
            String tenFile,
            String mimeType,
            long dungLuongByte,
            LocalDateTime dongYGuiAiLuc,
            LocalDateTime ngayTao) {
    }

    public record Tep(String khoaLuuTru, String mimeType, LocalDateTime dongYGuiAiLuc) {
    }

    public List<GhiAm> danhSach(int hop) {
        return jdbc.sql("""
            SELECT ghi_am_id, ten_file, mime_type, dung_luong_byte, dong_y_gui_ai_luc, ngay_tao
            FROM ai_ghi_am_cuoc_hop WHERE cuoc_hop_id=:hop ORDER BY ghi_am_id DESC
            """).param("hop", hop).query(GhiAm.class).list();
    }

    public Optional<Tep> tep(int hop, int id) {
        return jdbc.sql("""
            SELECT khoa_luu_tru,mime_type,dong_y_gui_ai_luc FROM ai_ghi_am_cuoc_hop
            WHERE cuoc_hop_id=:hop AND ghi_am_id=:id
            """).param("hop", hop).param("id", id).query(Tep.class).optional();
    }

    public void luu(
            int hop,
            int user,
            String name,
            String key,
            String mime,
            long size,
            boolean consent) {
        jdbc
                .sql("""
            INSERT INTO ai_ghi_am_cuoc_hop
            (cuoc_hop_id,nguoi_tao_id,ten_file,khoa_luu_tru,mime_type,dung_luong_byte,dong_y_gui_ai_luc)
            VALUES (:hop,:user,:name,:key,:mime,:size,IF(:consent,CURRENT_TIMESTAMP,NULL))
            """)
                .param("hop", hop)
                .param("user", user)
                .param("name", name)
                .param("key", key)
                .param("mime", mime)
                .param("size", size)
                .param("consent", consent)
                .update();
    }
}
