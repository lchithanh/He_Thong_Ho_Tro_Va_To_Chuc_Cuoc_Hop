package com.example.demo.ai.repository;

import com.example.demo.ai.dto.response.AiSoanThaoBienBanResponses.DuThao;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class AiSoanThaoBienBanRepository {
    private final JdbcClient jdbc;

    public int luuDuThao(Integer hopId, Integer userId, String input, String draft, KeyHolder key) {
        return jdbc
                .sql("""
                INSERT INTO ket_qua_xu_ly_ai
                    (cuoc_hop_id, nguoi_yeu_cau_id, loai_xu_ly, noi_dung_dau_vao,
                     ket_qua_dau_ra, trang_thai, thoi_gian_ket_thuc)
                VALUES (:hop, :user, 'SOAN_THAO_BIEN_BAN', :input, :output,
                        'HOAN_THANH', CURRENT_TIMESTAMP)
                """)
                .param("hop", hopId)
                .param("user", userId)
                .param("input", input)
                .param("output", draft)
                .update(key, "ket_qua_ai_id");
    }

    public Optional<DuThao> timBanCu(
            Integer hopId,
            Integer userId,
            String fingerprint,
            RowMapper<DuThao> mapper) {
        return jdbc
                .sql("""
            SELECT ket_qua_ai_id, ket_qua_dau_ra, noi_dung_dau_vao
            FROM ket_qua_xu_ly_ai
            WHERE cuoc_hop_id = :hop AND nguoi_yeu_cau_id = :user
              AND loai_xu_ly = 'SOAN_THAO_BIEN_BAN' AND trang_thai = 'HOAN_THANH'
              AND CASE WHEN JSON_VALID(noi_dung_dau_vao)
                       THEN JSON_UNQUOTE(JSON_EXTRACT(noi_dung_dau_vao, '$.maSnapshot'))
                  END = :fingerprint
            ORDER BY ket_qua_ai_id DESC LIMIT 1
            """)
                .param("hop", hopId)
                .param("user", userId)
                .param("fingerprint", fingerprint)
                .query(mapper)
                .optional();
    }

    public List<DuThao> lichSu(Integer hopId, Integer userId, RowMapper<DuThao> mapper) {
        return jdbc
                .sql("""
            SELECT ket_qua_ai_id, noi_dung_dau_vao, ket_qua_dau_ra, thoi_gian_ket_thuc
            FROM ket_qua_xu_ly_ai
            WHERE cuoc_hop_id = :hop AND nguoi_yeu_cau_id = :user
              AND loai_xu_ly = 'SOAN_THAO_BIEN_BAN' AND trang_thai = 'HOAN_THANH'
            AND COALESCE(CASE WHEN JSON_VALID(noi_dung_dau_vao) THEN JSON_UNQUOTE(JSON_EXTRACT(noi_dung_dau_vao,'$.cheDo')) END,'') <> 'NHAP_TRONG_HOP'
            ORDER BY ket_qua_ai_id DESC LIMIT 20
            """)
                .param("hop", hopId)
                .param("user", userId)
                .query(mapper)
                .list();
    }
}
