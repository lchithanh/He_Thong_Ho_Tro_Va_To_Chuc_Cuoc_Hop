package com.example.demo.repository;

import com.example.demo.dto.response.GhiChuCuocHopResponses.GhiChu;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class GhiChuCuocHopRepository {
    private final JdbcClient jdbc;

    public int luu(
            Integer cuocHopId,
            Integer ghiChuId,
            String chuDe,
            String nguoiPhatBieu,
            String yKienChinh,
            String noiDungChot,
            Integer phienBan,
            String nguon) {
        String sql = ghiChuId == null ? """
                INSERT INTO ghi_chu_cuoc_hop (cuoc_hop_id, chu_de, nguoi_phat_bieu, y_kien_chinh, noi_dung_chot, nguon_ai)
                VALUES (:hop, :chuDe, NULLIF(:nguoiPhatBieu, ''), :yKien, :noiDungChot, :nguon)
                """ : """
                UPDATE ghi_chu_cuoc_hop
                SET chu_de = :chuDe, nguoi_phat_bieu = NULLIF(:nguoiPhatBieu, ''),
                    y_kien_chinh = :yKien, noi_dung_chot = :noiDungChot, phien_ban = phien_ban + 1
                WHERE cuoc_hop_id = :hop AND ghi_chu_id = :id AND phien_ban = :phienBan
                """;
        var lenh = jdbc
                .sql(sql)
                .param("hop", cuocHopId)
                .param("chuDe", chuDe)
                .param("nguoiPhatBieu", nguoiPhatBieu)
                .param("yKien", yKienChinh)
                .param("noiDungChot", noiDungChot);
        if (ghiChuId != null) {
            lenh.param("id", ghiChuId).param("phienBan", phienBan);
        }
        if (ghiChuId == null)
            lenh.param("nguon", nguon);
        return lenh.update();
    }

    public int xoa(Integer cuocHopId, Integer ghiChuId, Integer phienBan) {
        return jdbc
                .sql("""
                DELETE FROM ghi_chu_cuoc_hop
                WHERE cuoc_hop_id = :hop AND ghi_chu_id = :id AND phien_ban = :phienBan
                """)
                .param("hop", cuocHopId)
                .param("id", ghiChuId)
                .param("phienBan", phienBan)
                .update();
    }

    public List<GhiChu> danhSach(Integer cuocHopId, RowMapper<GhiChu> mapper) {
        return jdbc.sql("""
                SELECT ghi_chu_id, chu_de, nguoi_phat_bieu, y_kien_chinh, noi_dung_chot, phien_ban, nguon_ai
                FROM ghi_chu_cuoc_hop WHERE cuoc_hop_id = :hop ORDER BY ghi_chu_id
                """).param("hop", cuocHopId).query(mapper).list();
    }

    public Integer demPhienAm(Integer hop, Integer phienAmId, Integer phienBan, Integer banGoc) {
        return jdbc
                .sql("""
                    SELECT COUNT(*) FROM ai_phien_am_cuoc_hop p JOIN ai_ghi_am_cuoc_hop g ON p.ghi_am_id=g.ghi_am_id
                    WHERE g.cuoc_hop_id=:hop AND p.phien_am_id=:pa
                      AND (:goc=1 OR p.phien_ban=:v)
                    """)
                .param("hop", hop)
                .param("pa", phienAmId)
                .param("v", phienBan)
                .param("goc", banGoc)
                .query(Integer.class)
                .single();
    }

    public Optional<String> layDuLieuAi(Integer hop, Integer ketQuaAiId) {
        return jdbc.sql("""
                    SELECT ket_qua_dau_ra FROM ket_qua_xu_ly_ai WHERE cuoc_hop_id=:hop
                    AND ket_qua_ai_id=:id AND loai_xu_ly='PHAN_TICH_PHIEN_AM' AND trang_thai='HOAN_THANH'
                    """).param("hop", hop).param("id", ketQuaAiId).query(String.class).optional();
    }
}
