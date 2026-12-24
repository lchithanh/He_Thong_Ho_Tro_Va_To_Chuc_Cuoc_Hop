package com.example.demo.ai.repository;

import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.entity.AiPhienAmCuocHop;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface AiPhienAmRepository extends Repository<AiPhienAmCuocHop, Integer> {

    record PhienAm(
            Integer phienAmId,
            Integer ghiAmId,
            String model,
            String noiDungGoc,
            String noiDungHieuChinh,
            int phienBan) {
    }

    @Query("""
            SELECT COUNT(p) > 0 FROM AiPhienAmCuocHop p JOIN p.ghiAm g
            WHERE g.cuocHopId = :hop AND p.ghiAm.ghiAmId = :id
            """)
    boolean daCoPhienAm(@Param("hop") int hop, @Param("id") int id);

    @Query("""
            SELECT new com.example.demo.ai.repository.AiPhienAmRepository$PhienAm(
                p.phienAmId, p.ghiAm.ghiAmId, p.model, p.noiDungGoc, p.noiDungHieuChinh, p.phienBan)
            FROM AiPhienAmCuocHop p JOIN p.ghiAm g
            WHERE g.cuocHopId = :hop ORDER BY p.phienAmId
            """)
    List<PhienAm> danhSach(@Param("hop") int hop);

    default int luu(int hopId, int ghiAmId, int userId, AiGeminiResult result) {
        return themNeuDaDongY(hopId, ghiAmId, userId, result.model(), result.text(),
                result.promptTokens(), result.outputTokens(), result.totalTokens());
    }

    @Transactional
    @Modifying
    @Query(value = """
            INSERT INTO ai_phien_am_cuoc_hop
                (ghi_am_id, nguoi_yeu_cau_id, model, noi_dung_goc, prompt_tokens, output_tokens, total_tokens)
            SELECT ghi_am_id, :user, :model, :text, :prompt, :output, :total
            FROM ai_ghi_am_cuoc_hop
            WHERE ghi_am_id = :id AND cuoc_hop_id = :hop AND dong_y_gui_ai_luc IS NOT NULL
            """, nativeQuery = true)
    int themNeuDaDongY(
            @Param("hop") int hop,
            @Param("id") int id,
            @Param("user") int user,
            @Param("model") String model,
            @Param("text") String text,
            @Param("prompt") Integer prompt,
            @Param("output") Integer output,
            @Param("total") Integer total);

    @Transactional
    @Modifying
    @Query("""
            UPDATE AiPhienAmCuocHop p SET p.noiDungHieuChinh = :text, p.phienBan = p.phienBan + 1,
                p.nguoiHieuChinhId = :user, p.ngayHieuChinh = LOCAL DATETIME
            WHERE p.phienAmId = :id AND p.phienBan = :version AND EXISTS (
                SELECT g FROM AiGhiAmCuocHop g WHERE g.ghiAmId = p.ghiAm.ghiAmId AND g.cuocHopId = :hop)
            """)
    int hieuChinh(
            @Param("hop") int hop,
            @Param("id") int id,
            @Param("user") int user,
            @Param("version") int version,
            @Param("text") String text);
}
