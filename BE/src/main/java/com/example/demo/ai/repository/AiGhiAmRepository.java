package com.example.demo.ai.repository;

import com.example.demo.entity.AiGhiAmCuocHop;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface AiGhiAmRepository extends Repository<AiGhiAmCuocHop, Integer> {

    record GhiAm(
            int ghiAmId,
            String tenFile,
            String mimeType,
            long dungLuongByte,
            LocalDateTime dongYGuiAiLuc,
            LocalDateTime ngayTao) {
    }

    record Tep(String khoaLuuTru, String mimeType, LocalDateTime dongYGuiAiLuc) {
    }

    @Query("""
            SELECT new com.example.demo.ai.repository.AiGhiAmRepository$GhiAm(
                g.ghiAmId, g.tenFile, g.mimeType, g.dungLuongByte, g.dongYGuiAiLuc, g.ngayTao)
            FROM AiGhiAmCuocHop g WHERE g.cuocHopId = :hop ORDER BY g.ghiAmId DESC
            """)
    List<GhiAm> danhSach(@Param("hop") int hop);

    @Query("""
            SELECT new com.example.demo.ai.repository.AiGhiAmRepository$Tep(
                g.khoaLuuTru, g.mimeType, g.dongYGuiAiLuc)
            FROM AiGhiAmCuocHop g WHERE g.cuocHopId = :hop AND g.ghiAmId = :id
            """)
    Optional<Tep> tep(@Param("hop") int hop, @Param("id") int id);

    @Transactional
    @Modifying
    @Query(value = """
            INSERT INTO ai_ghi_am_cuoc_hop
                (cuoc_hop_id, nguoi_tao_id, ten_file, khoa_luu_tru, mime_type, dung_luong_byte, dong_y_gui_ai_luc)
            VALUES (:hop, :user, :name, :key, :mime, :size, IF(:consent, CURRENT_TIMESTAMP, NULL))
            """, nativeQuery = true)
    void luu(
            @Param("hop") int hop,
            @Param("user") int user,
            @Param("name") String name,
            @Param("key") String key,
            @Param("mime") String mime,
            @Param("size") long size,
            @Param("consent") boolean consent);
}
