package com.example.demo.repository;

import com.example.demo.entity.GhiChuCuocHop;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface GhiChuCuocHopRepository extends Repository<GhiChuCuocHop, Integer> {

    record DongGhiChu(Integer id, String chuDe, String nguoiPhatBieu, String yKienChinh,
            String noiDungChot, Integer phienBan, String nguonAi) {
    }

    @Query("""
            SELECT new com.example.demo.repository.GhiChuCuocHopRepository$DongGhiChu(
                g.ghiChuId, g.chuDe, g.nguoiPhatBieu, g.yKienChinh, g.noiDungChot, g.phienBan, g.nguonAi)
            FROM GhiChuCuocHop g WHERE g.cuocHopId = :hop ORDER BY g.ghiChuId
            """)
    List<DongGhiChu> danhSach(@Param("hop") Integer hop);

    @Query("""
            SELECT COUNT(p) FROM AiPhienAmCuocHop p JOIN p.ghiAm g
            WHERE g.cuocHopId = :hop AND p.phienAmId = :pa AND (:goc = 1 OR p.phienBan = :v)
            """)
    int demPhienAm(
            @Param("hop") Integer hop,
            @Param("pa") Integer pa,
            @Param("v") Integer v,
            @Param("goc") Integer goc);

    @Transactional
    @Modifying
    @Query(value = """
            INSERT INTO ghi_chu_cuoc_hop (cuoc_hop_id, chu_de, nguoi_phat_bieu, y_kien_chinh, noi_dung_chot, nguon_ai)
            VALUES (:hop, :chuDe, NULLIF(:nguoi, ''), :yKien, :chot, :nguon)
            """, nativeQuery = true)
    int them(
            @Param("hop") Integer hop,
            @Param("chuDe") String chuDe,
            @Param("nguoi") String nguoi,
            @Param("yKien") String yKien,
            @Param("chot") String chot,
            @Param("nguon") String nguon);

    @Transactional
    @Modifying
    @Query("""
            UPDATE GhiChuCuocHop g SET g.chuDe = :chuDe, g.nguoiPhatBieu = NULLIF(:nguoi, ''),
                g.yKienChinh = :yKien, g.noiDungChot = :chot, g.phienBan = g.phienBan + 1
            WHERE g.cuocHopId = :hop AND g.ghiChuId = :id AND g.phienBan = :v
            """)
    int sua(
            @Param("hop") Integer hop,
            @Param("id") Integer id,
            @Param("chuDe") String chuDe,
            @Param("nguoi") String nguoi,
            @Param("yKien") String yKien,
            @Param("chot") String chot,
            @Param("v") Integer v);

    @Transactional
    @Modifying
    @Query("""
            DELETE FROM GhiChuCuocHop g WHERE g.cuocHopId = :hop AND g.ghiChuId = :id AND g.phienBan = :v
            """)
    int xoa(@Param("hop") Integer hop, @Param("id") Integer id, @Param("v") Integer v);
}
