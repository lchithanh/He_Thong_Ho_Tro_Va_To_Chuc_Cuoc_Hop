package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TrangThaiEmailDoiLich {
    private final JdbcClient jdbc;
    private final ApplicationEventPublisher suKien;

    record LanGui(int lichHopId, String loai, int nguoiNhanId, int lanGui) {}
    public record KetQua(String loai, Integer nguoiNhanId, String hoTen, String trangThai) {}

    void xepGui(int lichHopId, String loai, int nguoiNhanId, String diaChi,
            String chuDe, String noiDung, boolean guiLai) {
        if (diaChi == null || diaChi.isBlank() || diaChi.strip().toLowerCase(Locale.ROOT).endsWith(".invalid")) return;

        LocalDateTime hienTai = LocalDateTime.now();
        int soDong = guiLai
                ? jdbc.sql("""
                        UPDATE lich_su_gui_thong_bao
                        SET trang_thai = 'CHO_GUI', lan_gui = lan_gui + 1, cap_nhat = :hienTai
                        WHERE su_kien = 'DOI_LICH' AND lich_hop_id = :lich AND loai = :loai AND nguoi_nhan_id = :id
                          AND (trang_thai = 'LOI' OR (trang_thai = 'CHO_GUI' AND cap_nhat <= :quaHan))
                        """).param("lich", lichHopId).param("loai", loai).param("id", nguoiNhanId)
                        .param("hienTai", hienTai).param("quaHan", hienTai.minusMinutes(5)).update()
                : jdbc.sql("""
                        INSERT INTO lich_su_gui_thong_bao (su_kien, lich_hop_id, loai, nguoi_nhan_id, cap_nhat, trang_thai, lan_gui)
                        VALUES ('DOI_LICH', ?, ?, ?, ?, 'CHO_GUI', 1)
                        """).params(lichHopId, loai, nguoiNhanId, hienTai).update();
        if (soDong == 0) return;

        int lanGui = jdbc.sql("""
                SELECT lan_gui FROM lich_su_gui_thong_bao
                WHERE su_kien = 'DOI_LICH' AND lich_hop_id = ? AND loai = ? AND nguoi_nhan_id = ?
                """).params(lichHopId, loai, nguoiNhanId).query(Integer.class).single();
        suKien.publishEvent(new ThongBaoEmailCuocHop.EmailCanGui(lichHopId, List.of(diaChi.strip()), chuDe, noiDung,
                null, new LanGui(lichHopId, loai, nguoiNhanId, lanGui)));
    }

    boolean conHieuLuc(LanGui muc) {
        return jdbc.sql("""
                SELECT EXISTS (
                    SELECT 1 FROM lich_su_gui_thong_bao e
                    WHERE e.su_kien = 'DOI_LICH' AND e.lich_hop_id = ? AND e.loai = ? AND e.nguoi_nhan_id = ?
                      AND e.lan_gui = ? AND e.trang_thai = 'CHO_GUI'
                )
                """).params(muc.lichHopId(), muc.loai(), muc.nguoiNhanId(), muc.lanGui()).query(Boolean.class).single();
    }

    void ghiKetQua(LanGui muc, boolean thanhCong) {
        if (muc == null) return;
        jdbc.sql("""
                UPDATE lich_su_gui_thong_bao SET trang_thai = ?, cap_nhat = ?
                WHERE su_kien = 'DOI_LICH' AND lich_hop_id = ? AND loai = ? AND nguoi_nhan_id = ? AND lan_gui = ?
                  AND trang_thai = 'CHO_GUI'
                """).params(thanhCong ? "DA_GUI" : "LOI", LocalDateTime.now(),
                        muc.lichHopId(), muc.loai(), muc.nguoiNhanId(), muc.lanGui()).update();
    }

    List<KetQua> layKetQua(int lichHopId) {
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
                """).param("lich", lichHopId).param("quaHan", LocalDateTime.now().minusMinutes(5)).query(KetQua.class).list();
    }
}
