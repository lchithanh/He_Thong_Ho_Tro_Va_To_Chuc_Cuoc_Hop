package com.example.demo.repository;

import com.example.demo.dto.response.LichHopResponses.LichBanPhong;
import com.example.demo.dto.response.LichHopResponses.LoiMoiDoiLich;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class LichHopJdbcRepository {
    private final JdbcClient jdbc;

    private static final String HAN_DOI_LICH_SQL = """
            COALESCE(l.han_phan_hoi_doi_lich,
                     LEAST(l.thoi_gian_bat_dau, COALESCE(c.thoi_gian_bat_dau, l.thoi_gian_bat_dau)))
            """;

    public List<LichBanPhong> layLichBanPhong(
            Integer cuocHopId,
            LocalDateTime batDau,
            LocalDateTime ketThuc) {
        return jdbc
                .sql("""
                SELECT p.phong_hop_id, p.ten_phong_hop, l.thoi_gian_bat_dau AS bat_dau,
                    l.thoi_gian_ket_thuc AS ket_thuc, (l.cuoc_hop_id = :hop) AS lich_cua_ho_so
                FROM lich_hop l JOIN phong_hop p ON p.phong_hop_id = l.phong_hop_id
                WHERE l.trang_thai = 'DA_XAC_NHAN' AND l.thoi_gian_bat_dau < :ketThuc
                    AND l.thoi_gian_ket_thuc > :batDau
                ORDER BY l.thoi_gian_bat_dau, p.ten_phong_hop, l.lich_hop_id
                """)
                .param("hop", cuocHopId)
                .param("batDau", batDau)
                .param("ketThuc", ketThuc)
                .query(LichBanPhong.class)
                .list();
    }

    public List<LoiMoiDoiLich> loiMoiDoiLich(Integer nguoiDungId, LocalDateTime hienTai) {
        return jdbc
                .sql("""
                SELECT l.lich_hop_id, ch.cuoc_hop_id, ch.tieu_de, c.thoi_gian_bat_dau AS bat_dau_cu,
                       c.thoi_gian_ket_thuc AS ket_thuc_cu, l.thoi_gian_bat_dau AS bat_dau_moi,
                       l.thoi_gian_ket_thuc AS ket_thuc_moi, l.ly_do_thay_doi AS ly_do, p.dong_y,
                       (%1$s > :hienTai) AS con_han,
                       pc.ten_phong_hop AS ten_phong_cu, pm.ten_phong_hop AS ten_phong_moi, %1$s AS han_phan_hoi,
                       CASE WHEN l.nguoi_de_xuat_id = p.nguoi_dung_id AND NOT (ch.nguoi_chu_tri_id <=> p.nguoi_dung_id)
                            THEN 0 ELSE p.bat_buoc END AS bat_buoc,
                       (p.nguoi_dung_id <=> ch.nguoi_chu_tri_id) AS la_chu_tri
                FROM phan_hoi_doi_lich p JOIN lich_hop l ON l.lich_hop_id = p.lich_hop_id
                JOIN lich_hop c ON c.lich_hop_id = l.lich_thay_the_id
                JOIN cuoc_hop ch ON ch.cuoc_hop_id = l.cuoc_hop_id
                LEFT JOIN phong_hop pc ON pc.phong_hop_id = c.phong_hop_id
                LEFT JOIN phong_hop pm ON pm.phong_hop_id = l.phong_hop_id
                WHERE p.nguoi_dung_id = :nguoi AND p.bat_buoc IS NOT NULL AND l.trang_thai = 'DE_XUAT' AND l.la_lich_doi = 1
                ORDER BY l.thoi_gian_bat_dau
                """.formatted(HAN_DOI_LICH_SQL))
                .param("nguoi", nguoiDungId)
                .param("hienTai", hienTai)
                .query(LoiMoiDoiLich.class)
                .list();
    }

    public List<Integer> layDoiLichHetHan(LocalDateTime hienTai) {
        return jdbc
                .sql("""
                SELECT l.lich_hop_id FROM lich_hop l
                LEFT JOIN lich_hop c ON c.lich_hop_id = l.lich_thay_the_id
                JOIN cuoc_hop h ON h.cuoc_hop_id = l.cuoc_hop_id
                WHERE l.la_lich_doi = 1 AND l.trang_thai = 'DE_XUAT' AND l.da_bao_doi_lich_het_han IS NULL
                    AND h.buoc_xu_ly_hien_tai = 'THU_KY_TO_CHUC' AND %s <= :hienTai
                ORDER BY l.lich_hop_id LIMIT 100
                """.formatted(HAN_DOI_LICH_SQL))
                .param("hienTai", hienTai)
                .query(Integer.class)
                .list();
    }

    public List<Integer> layIdDoiLichCanXuLy() {
        return jdbc.sql("""
                SELECT l.lich_hop_id FROM lich_hop l
                JOIN cuoc_hop h ON h.cuoc_hop_id = l.cuoc_hop_id
                WHERE l.la_lich_doi = 1 AND l.trang_thai = 'DE_XUAT'
                    AND (l.da_bao_doi_lich_het_han IS NOT NULL OR NOT EXISTS (
                        SELECT 1 FROM phan_hoi_doi_lich p WHERE p.lich_hop_id = l.lich_hop_id
                          AND (p.khach_moi_cuoc_hop_id IS NOT NULL OR (p.bat_buoc = 1
                            AND (p.nguoi_dung_id <> l.nguoi_de_xuat_id OR p.nguoi_dung_id = h.nguoi_chu_tri_id)))
                          AND (p.dong_y IS NULL OR p.dong_y = 0)
                    ))
                    AND h.buoc_xu_ly_hien_tai = 'THU_KY_TO_CHUC'
                ORDER BY l.thoi_gian_bat_dau, l.lich_hop_id
                """).query(Integer.class).list();
    }
}
