package com.example.demo.ai.repository;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.support.GeneratedKeyHolder;

@Repository
public class AiKetQuaPhanTichRepository {
    private final JdbcClient jdbc;

    public AiKetQuaPhanTichRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public int luu(int hopId, int userId, String input, String output) {
        var key = new GeneratedKeyHolder();
        int rows = jdbc
                .sql("""
            INSERT INTO ket_qua_xu_ly_ai
            (cuoc_hop_id, nguoi_yeu_cau_id, loai_xu_ly, noi_dung_dau_vao,
             ket_qua_dau_ra, trang_thai, thoi_gian_ket_thuc)
            VALUES (:hop, :user, 'PHAN_TICH_PHIEN_AM', :input, :output,
                    'HOAN_THANH', CURRENT_TIMESTAMP)
            """)
                .param("hop", hopId)
                .param("user", userId)
                .param("input", input)
                .param("output", output)
                .update(key, "ket_qua_ai_id");
        if (rows != 1 || key.getKey() == null)
            throw new IllegalStateException("Khong luu duoc ket qua AI");
        return key.getKey().intValue();
    }

    public record LichSu(int ketQuaAiId, java.time.LocalDateTime thoiGianKetThuc) {
    }

    public record ChiTiet(
            int ketQuaAiId,
            String ketQuaDauRa,
            java.time.LocalDateTime thoiGianKetThuc) {
    }

    public java.util.List<LichSu> danhSach(int hopId, int offset) {
        return jdbc.sql("""
            SELECT ket_qua_ai_id, thoi_gian_ket_thuc FROM ket_qua_xu_ly_ai
            WHERE cuoc_hop_id=:hop AND loai_xu_ly='PHAN_TICH_PHIEN_AM' AND trang_thai='HOAN_THANH'
            ORDER BY ket_qua_ai_id DESC LIMIT 20 OFFSET :offset
            """).param("hop", hopId).param("offset", offset).query(LichSu.class).list();
    }

    public java.util.Optional<ChiTiet> chiTiet(int hopId, int id) {
        return jdbc.sql("""
            SELECT ket_qua_ai_id, ket_qua_dau_ra, thoi_gian_ket_thuc FROM ket_qua_xu_ly_ai
            WHERE cuoc_hop_id=:hop AND ket_qua_ai_id=:id
              AND loai_xu_ly='PHAN_TICH_PHIEN_AM' AND trang_thai='HOAN_THANH'
            """).param("hop", hopId).param("id", id).query(ChiTiet.class).optional();
    }
}
