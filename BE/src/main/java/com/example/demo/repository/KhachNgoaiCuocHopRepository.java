package com.example.demo.repository;

import com.example.demo.entity.QuyenTaiLieuKhach;
import com.example.demo.repository.projection.KhachNgoaiCuocHopProjection.PhanHoiLichMoi;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface KhachNgoaiCuocHopRepository extends Repository<QuyenTaiLieuKhach, QuyenTaiLieuKhach.Khoa> {

    @Transactional
    @Modifying
    @Query("""
            UPDATE PhanHoiDoiLich p SET p.dongY = :dongY, p.thoiGianPhanHoi = LOCAL DATETIME
            WHERE p.lichHopId = :lich AND p.khachMoiCuocHopId = :khach
            """)
    int phanHoiDoiLich(
            @Param("dongY") boolean dongY,
            @Param("lich") Integer lich,
            @Param("khach") Integer khach);

    @Query("""
            SELECT new com.example.demo.repository.projection.KhachNgoaiCuocHopProjection$PhanHoiLichMoi(p.dongY)
            FROM PhanHoiDoiLich p WHERE p.lichHopId = :lich AND p.khachMoiCuocHopId = :khach
            """)
    Optional<PhanHoiLichMoi> layPhanHoi(
            @Param("lich") Integer lich,
            @Param("khach") Integer khach);

    @Transactional
    @Modifying
    @Query("""
            DELETE FROM QuyenTaiLieuKhach q WHERE q.khachMoiCuocHopId = :id
            """)
    void thuHoiHet(@Param("id") int id);

    @Transactional
    @Modifying
    @Query("""
            DELETE FROM QuyenTaiLieuKhach q WHERE q.khachMoiCuocHopId = :khach AND q.taiLieuId = :tep
            """)
    int thuHoiTep(@Param("khach") Integer khach, @Param("tep") Integer tep);

    @Transactional
    @Modifying
    @Query(value = """
            INSERT INTO quyen_tai_lieu_khach (khach_moi_cuoc_hop_id, tai_lieu_id) VALUES (:khach, :tep)
            """, nativeQuery = true)
    int capQuyenTaiLieu(@Param("khach") Integer khach, @Param("tep") Integer tep);

    @Query("""
            SELECT q.taiLieuId FROM QuyenTaiLieuKhach q JOIN TaiLieuCuocHop t ON t.taiLieuId = q.taiLieuId
            WHERE q.khachMoiCuocHopId = :khach AND t.cuocHop.cuocHopId = :hop
            """)
    Set<Integer> layTaiLieuDaChiaSe(@Param("khach") Integer khach, @Param("hop") Integer hop);
}
