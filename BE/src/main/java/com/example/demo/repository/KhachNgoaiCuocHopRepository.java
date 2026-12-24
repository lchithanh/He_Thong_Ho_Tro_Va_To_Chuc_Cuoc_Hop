package com.example.demo.repository;

import com.example.demo.repository.projection.KhachNgoaiCuocHopProjection.PhanHoiLichMoi;
import java.util.Optional;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class KhachNgoaiCuocHopRepository {
    private final JdbcClient jdbc;

    public int phanHoiDoiLich(boolean dongY, Integer lichHopId, Integer khachMoiCuocHopId) {
        return jdbc
                .sql("""
                UPDATE phan_hoi_doi_lich SET dong_y = :dongY, thoi_gian_phan_hoi = CURRENT_TIMESTAMP
                WHERE lich_hop_id = :lich AND khach_moi_cuoc_hop_id = :khach
                """)
                .param("dongY", dongY)
                .param("lich", lichHopId)
                .param("khach", khachMoiCuocHopId)
                .update();
    }

    public Optional<PhanHoiLichMoi> layPhanHoi(Integer lichHopId, Integer khachMoiCuocHopId) {
        return jdbc
                .sql("""
                SELECT dong_y FROM phan_hoi_doi_lich
                WHERE lich_hop_id = :lich AND khach_moi_cuoc_hop_id = :khach
                """)
                .param("lich", lichHopId)
                .param("khach", khachMoiCuocHopId)
                .query(PhanHoiLichMoi.class)
                .optional();
    }

    public void thuHoiHet(int id) {
        jdbc
                .sql("DELETE FROM quyen_tai_lieu_khach WHERE khach_moi_cuoc_hop_id=?")
                .param(id)
                .update();
    }

    public int thuHoiTep(Integer khachMoiCuocHopId, Integer taiLieuId) {
        return jdbc.sql("""
                DELETE FROM quyen_tai_lieu_khach
                WHERE khach_moi_cuoc_hop_id = ? AND tai_lieu_id = ?
                """).params(khachMoiCuocHopId, taiLieuId).update();
    }

    public int capQuyenTaiLieu(Integer khachMoiCuocHopId, Integer taiLieuId) {
        return jdbc
                .sql(
                        "INSERT INTO quyen_tai_lieu_khach (khach_moi_cuoc_hop_id, tai_lieu_id) VALUES (?, ?)")
                .params(khachMoiCuocHopId, taiLieuId)
                .update();
    }

    public Set<Integer> layTaiLieuDaChiaSe(Integer khachMoiCuocHopId, Integer cuocHopId) {
        return jdbc.sql("""
                SELECT q.tai_lieu_id FROM quyen_tai_lieu_khach q JOIN tai_lieu_cuoc_hop tl
                  ON tl.tai_lieu_id = q.tai_lieu_id
                WHERE q.khach_moi_cuoc_hop_id = ? AND tl.cuoc_hop_id = ?
                """).params(khachMoiCuocHopId, cuocHopId).query(Integer.class).set();
    }
}
