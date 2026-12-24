package com.example.demo.repository;

import com.example.demo.dto.response.TrangThaiEmailDoiLichResponses.KetQua;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class TrangThaiEmailDoiLichRepository {
    private final JdbcClient jdbc;

    public int xepGuiLai(
            Integer lichHopId,
            String loai,
            Integer nguoiNhanId,
            LocalDateTime hienTai,
            LocalDateTime quaHan) {
        return jdbc
                .sql("""
                        UPDATE lich_su_gui_thong_bao
                        SET trang_thai = 'CHO_GUI', lan_gui = lan_gui + 1, cap_nhat = :hienTai
                        WHERE su_kien = 'DOI_LICH' AND lich_hop_id = :lich AND loai = :loai AND nguoi_nhan_id = :id
                          AND (trang_thai = 'LOI' OR (trang_thai = 'CHO_GUI' AND cap_nhat <= :quaHan))
                        """)
                .param("lich", lichHopId)
                .param("loai", loai)
                .param("id", nguoiNhanId)
                .param("hienTai", hienTai)
                .param("quaHan", quaHan)
                .update();
    }

    public int xepGui(Integer lichHopId, String loai, Integer nguoiNhanId, LocalDateTime hienTai) {
        return jdbc.sql("""
                        INSERT INTO lich_su_gui_thong_bao (su_kien, lich_hop_id, loai, nguoi_nhan_id, cap_nhat, trang_thai, lan_gui)
                        VALUES ('DOI_LICH', ?, ?, ?, ?, 'CHO_GUI', 1)
                        """).params(lichHopId, loai, nguoiNhanId, hienTai).update();
    }

    public Integer layLanGui(Integer lichHopId, String loai, Integer nguoiNhanId) {
        return jdbc.sql("""
                SELECT lan_gui FROM lich_su_gui_thong_bao
                WHERE su_kien = 'DOI_LICH' AND lich_hop_id = ? AND loai = ? AND nguoi_nhan_id = ?
                """).params(lichHopId, loai, nguoiNhanId).query(Integer.class).single();
    }

    public Boolean conHieuLuc(Integer lichHopId, String loai, Integer nguoiNhanId, Integer lanGui) {
        return jdbc.sql("""
                SELECT EXISTS (
                    SELECT 1 FROM lich_su_gui_thong_bao e
                    WHERE e.su_kien = 'DOI_LICH' AND e.lich_hop_id = ? AND e.loai = ? AND e.nguoi_nhan_id = ?
                      AND e.lan_gui = ? AND e.trang_thai = 'CHO_GUI'
                )
                """).params(lichHopId, loai, nguoiNhanId, lanGui).query(Boolean.class).single();
    }

    public int ghiKetQua(
            String trangThai,
            LocalDateTime hienTai,
            Integer lichHopId,
            String loai,
            Integer nguoiNhanId,
            Integer lanGui) {
        return jdbc.sql("""
                UPDATE lich_su_gui_thong_bao SET trang_thai = ?, cap_nhat = ?
                WHERE su_kien = 'DOI_LICH' AND lich_hop_id = ? AND loai = ? AND nguoi_nhan_id = ? AND lan_gui = ?
                  AND trang_thai = 'CHO_GUI'
                """).params(trangThai, hienTai, lichHopId, loai, nguoiNhanId, lanGui).update();
    }

    public List<KetQua> layKetQua(Integer lichHopId, LocalDateTime quaHan) {
        return jdbc.sql("""
                SELECT e.loai, e.nguoi_nhan_id, COALESCE(nd.ho_ten, km.ho_ten) AS ho_ten,
                    CASE WHEN e.trang_thai = 'CHO_GUI' AND e.cap_nhat <= :quaHan THEN 'LOI'
                        ELSE e.trang_thai END AS trang_thai
                FROM lich_su_gui_thong_bao e
                LEFT JOIN nguoi_dung nd ON e.loai = 'NOI_BO' AND nd.nguoi_dung_id = e.nguoi_nhan_id
                LEFT JOIN khach_moi_cuoc_hop kc ON e.loai = 'KHACH' AND kc.khach_moi_cuoc_hop_id = e.nguoi_nhan_id
                LEFT JOIN khach_moi km ON km.khach_moi_id = kc.khach_moi_id
                WHERE e.su_kien = 'DOI_LICH' AND e.lich_hop_id = :lich
                ORDER BY e.loai, ho_ten
                """).param("lich", lichHopId).param("quaHan", quaHan).query(KetQua.class).list();
    }
}
