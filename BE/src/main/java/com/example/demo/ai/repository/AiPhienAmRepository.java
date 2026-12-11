package com.example.demo.ai.repository;

import com.example.demo.ai.dto.AiGeminiResult;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public class AiPhienAmRepository {
    private final JdbcClient jdbc;
    public AiPhienAmRepository(JdbcClient jdbc) { this.jdbc = jdbc; }

    public record PhienAm(Integer phienAmId, Integer ghiAmId, String model,
            String noiDungGoc, String noiDungHieuChinh, int phienBan) {}

    public List<PhienAm> danhSach(int hopId) {
        return jdbc.sql("""
            SELECT p.phien_am_id, p.ghi_am_id, p.model, p.noi_dung_goc,
                   p.noi_dung_hieu_chinh, p.phien_ban
            FROM ai_phien_am_cuoc_hop p JOIN ai_ghi_am_cuoc_hop g ON g.ghi_am_id=p.ghi_am_id
            WHERE g.cuoc_hop_id=:hop ORDER BY p.phien_am_id
            """).param("hop", hopId).query(PhienAm.class).list();
    }

    public int luu(int hopId, int ghiAmId, int userId, AiGeminiResult result) {
        return jdbc.sql("""
            INSERT INTO ai_phien_am_cuoc_hop
            (ghi_am_id, nguoi_yeu_cau_id, model, noi_dung_goc, prompt_tokens, output_tokens, total_tokens)
            SELECT ghi_am_id, :user, :model, :text, :prompt, :output, :total
            FROM ai_ghi_am_cuoc_hop WHERE ghi_am_id=:id AND cuoc_hop_id=:hop
                AND dong_y_gui_ai_luc IS NOT NULL
            """).param("user", userId).param("model", result.model()).param("text", result.text())
                .param("prompt", result.promptTokens(), java.sql.Types.INTEGER)
                .param("output", result.outputTokens(), java.sql.Types.INTEGER)
                .param("total", result.totalTokens(), java.sql.Types.INTEGER)
                .param("id", ghiAmId).param("hop", hopId).update();
    }

    public int hieuChinh(int hopId, int id, int userId, int version, String text) {
        return jdbc.sql("""
            UPDATE ai_phien_am_cuoc_hop p JOIN ai_ghi_am_cuoc_hop g ON g.ghi_am_id=p.ghi_am_id
            SET p.noi_dung_hieu_chinh=:text, p.phien_ban=p.phien_ban+1,
                p.nguoi_hieu_chinh_id=:user, p.ngay_hieu_chinh=CURRENT_TIMESTAMP
            WHERE g.cuoc_hop_id=:hop AND p.phien_am_id=:id AND p.phien_ban=:version
            """).param("text", text).param("user", userId).param("hop", hopId)
                .param("id", id).param("version", version).update();
    }
}
