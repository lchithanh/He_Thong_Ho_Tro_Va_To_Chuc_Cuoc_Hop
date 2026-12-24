package com.example.demo.repository;

import com.example.demo.dto.response.LienKetLoiMoiKhachResponses.CapNhat;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class LienKetLoiMoiKhachRepository {
    private final JdbcClient jdbc;

    public int ghiNhan(Integer khachMoiCuocHopId, String bam, String noiDung) {
        return jdbc.sql("""
                INSERT INTO cap_nhat_loi_moi_khach (khach_moi_cuoc_hop_id, ma_truy_cap_sha256, noi_dung)
                VALUES (?, ?, ?)
                """).params(khachMoiCuocHopId, bam, noiDung).update();
    }

    public Optional<Integer> timIdTheoMa(String bam) {
        return jdbc
                .sql(
                        "SELECT khach_moi_cuoc_hop_id FROM cap_nhat_loi_moi_khach WHERE ma_truy_cap_sha256 = ?")
                .param(bam)
                .query(Integer.class)
                .optional();
    }

    public List<CapNhat> lichSu(Integer khachMoiCuocHopId) {
        return jdbc.sql("""
                SELECT cap_nhat_id, noi_dung, ngay_cap_nhat FROM cap_nhat_loi_moi_khach
                WHERE khach_moi_cuoc_hop_id = ? ORDER BY cap_nhat_id DESC LIMIT 50
                """).param(khachMoiCuocHopId).query(CapNhat.class).list();
    }
}
