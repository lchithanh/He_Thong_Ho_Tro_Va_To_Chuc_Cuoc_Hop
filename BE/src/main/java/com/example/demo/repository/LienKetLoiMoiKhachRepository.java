package com.example.demo.repository;

import com.example.demo.dto.response.LienKetLoiMoiKhachResponses.CapNhat;
import com.example.demo.entity.CapNhatLoiMoiKhach;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface LienKetLoiMoiKhachRepository extends Repository<CapNhatLoiMoiKhach, Long> {

    @Transactional
    @Modifying
    @Query(value = """
            INSERT INTO cap_nhat_loi_moi_khach (khach_moi_cuoc_hop_id, ma_truy_cap_sha256, noi_dung)
            VALUES (:khach, :bam, :noiDung)
            """, nativeQuery = true)
    int ghiNhan(
            @Param("khach") Integer khach,
            @Param("bam") String bam,
            @Param("noiDung") String noiDung);

    @Query("""
            SELECT c.khachMoiCuocHopId FROM CapNhatLoiMoiKhach c WHERE c.maTruyCapSha256 = :bam
            """)
    Optional<Integer> timIdTheoMa(@Param("bam") String bam);

    @Query("""
            SELECT new com.example.demo.dto.response.LienKetLoiMoiKhachResponses$CapNhat(
                c.capNhatId, c.noiDung, c.ngayCapNhat)
            FROM CapNhatLoiMoiKhach c WHERE c.khachMoiCuocHopId = :khach ORDER BY c.capNhatId DESC LIMIT 50
            """)
    List<CapNhat> lichSu(@Param("khach") Integer khach);
}
