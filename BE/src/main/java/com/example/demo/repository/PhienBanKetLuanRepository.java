package com.example.demo.repository;

import com.example.demo.dto.response.MoRongKetLuanResponses.PhienBan;
import com.example.demo.entity.PhienBanKetLuan;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface PhienBanKetLuanRepository extends Repository<PhienBanKetLuan, Integer> {

    @Query("""
            SELECT COUNT(p) FROM PhienBanKetLuan p WHERE p.ketLuan.ketLuanId = :id
            """)
    long demPhienBan(@Param("id") Integer id);

    @Query("""
            SELECT new com.example.demo.dto.response.MoRongKetLuanResponses$PhienBan(
                p.phienBanId, n.hoTen, p.tieuDe, p.noiDung, p.ngayTao)
            FROM PhienBanKetLuan p JOIN p.nguoiSua n
            WHERE p.ketLuan.ketLuanId = :id ORDER BY p.phienBanId DESC
            """)
    List<PhienBan> layPhienBan(@Param("id") Integer id);

    @Transactional
    @Modifying
    @Query(value = """
            INSERT INTO phien_ban_ket_luan (ket_luan_id, nguoi_sua_id, tieu_de, noi_dung)
            VALUES (:id, :nd, :tieuDe, :noiDung)
            """, nativeQuery = true)
    int luuPhienBan(
            @Param("id") Integer id,
            @Param("nd") Integer nd,
            @Param("tieuDe") String tieuDe,
            @Param("noiDung") String noiDung);
}
