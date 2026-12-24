package com.example.demo.repository;

import com.example.demo.dto.response.TomTatHoSoKetThucResponses.SoLieu;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class TomTatHoSoKetThucRepository {
    private final JdbcClient jdbc;

    public SoLieu laySoLieu(Integer hop) {
        return jdbc
                .sql("""
                SELECT
                    (SELECT COUNT(*) FROM ghi_chu_cuoc_hop WHERE cuoc_hop_id=:hop) AS ghi_chu,
                    (SELECT COUNT(*) FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id=v.cuoc_bau_id
                        WHERE b.cuoc_hop_id=:hop AND v.trang_thai='DA_CHOT') AS vong_chot,
                    (SELECT COUNT(*) FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id=v.cuoc_bau_id
                        WHERE b.cuoc_hop_id=:hop AND v.trang_thai='DA_HUY') AS vong_dung,
                    (SELECT COUNT(*) FROM nghi_quyet WHERE cuoc_hop_id=:hop AND trang_thai='THONG_QUA') AS nq_thong_qua,
                    (SELECT COUNT(*) FROM nghi_quyet WHERE cuoc_hop_id=:hop
                        AND trang_thai IN ('NHAP','DANG_BIEU_QUYET','YEU_CAU_CHINH_SUA')) AS nq_chua_xu_ly,
                    EXISTS(SELECT 1 FROM ket_qua_xu_ly_ai WHERE cuoc_hop_id=:hop
                        AND loai_xu_ly='SOAN_THAO_BIEN_BAN' AND trang_thai='HOAN_THANH'
                        AND CASE WHEN JSON_VALID(noi_dung_dau_vao)
                            THEN JSON_UNQUOTE(JSON_EXTRACT(noi_dung_dau_vao,'$.cheDo')) END='NHAP_TRONG_HOP') AS co_nhap_ai
                """)
                .param("hop", hop)
                .query(
                        (rs, row) -> new SoLieu(
                                rs.getLong("ghi_chu"),
                                rs.getLong("vong_chot"),
                                rs.getLong("vong_dung"),
                                rs.getLong("nq_thong_qua"),
                                rs.getLong("nq_chua_xu_ly"),
                                rs.getBoolean("co_nhap_ai")))
                .single();
    }
}
