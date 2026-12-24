package com.example.demo.repository;

import com.example.demo.dto.response.LichHopResponses.PhanHoiDoiLich;
import com.example.demo.dto.response.LichHopResponses.TienDoDoiLich;
import com.example.demo.repository.projection.PhanHoiDoiLichProjection.NguoiNhanDoiLich;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class PhanHoiDoiLichRepository {
    private final JdbcClient jdbc;

    // Đề xuất còn chờ từ phiên bản cũ có thể đã đánh dấu người tạo là bắt buộc.
    private static final String BAT_BUOC = """
            CASE WHEN EXISTS (
                SELECT 1 FROM lich_hop lx JOIN cuoc_hop cx ON cx.cuoc_hop_id = lx.cuoc_hop_id
                WHERE lx.lich_hop_id = p.lich_hop_id AND lx.trang_thai = 'DE_XUAT'
                  AND lx.nguoi_de_xuat_id = p.nguoi_dung_id
                  AND NOT (cx.nguoi_chu_tri_id <=> p.nguoi_dung_id)
            ) THEN 0 ELSE p.bat_buoc END
            """;

    public int themThanhVien(
            Integer lichHopId,
            Integer cuocHopId,
            Integer nguoiDungId,
            boolean chiThongBao) {
        return jdbc
                .sql("""
                INSERT INTO phan_hoi_doi_lich (lich_hop_id, nguoi_dung_id, bat_buoc)
                SELECT :lich, nd.nguoi_dung_id,
                    CASE WHEN nd.nguoi_dung_id = :nguoiTaoLich
                              AND NOT (nd.nguoi_dung_id <=> ch.nguoi_chu_tri_id) THEN 0
                         WHEN tv.vai_tro_tai_cuoc_hop = 'THAM_DU'
                         AND (tv.loai_tham_du = 'NAM_THONG_TIN'
                              OR (tv.loai_tham_du IS NULL AND :chiThongBao))
                         AND NOT (nd.nguoi_dung_id <=> ch.nguoi_chu_tri_id)
                         AND NOT (nd.nguoi_dung_id <=> ch.thu_ky_cuoc_hop_id)
                         THEN 0 ELSE 1 END
                FROM cuoc_hop ch JOIN nguoi_dung nd ON nd.trang_thai = 'HOAT_DONG'
                LEFT JOIN thanh_vien_cuoc_hop tv ON tv.cuoc_hop_id = ch.cuoc_hop_id
                  AND tv.nguoi_dung_id = nd.nguoi_dung_id
                WHERE ch.cuoc_hop_id = :hop AND (
                    nd.nguoi_dung_id IN (:nguoiTaoLich, ch.nguoi_chu_tri_id, ch.thu_ky_cuoc_hop_id)
                    OR tv.vai_tro_tai_cuoc_hop IN ('CHU_TRI', 'THU_KY', 'THU_KY_CUOC_HOP')
                    OR (tv.vai_tro_tai_cuoc_hop = 'THAM_DU' AND tv.trang_thai_moi IN ('CHO_PHAN_HOI', 'DA_XAC_NHAN'))
                )
                """)
                .param("lich", lichHopId)
                .param("hop", cuocHopId)
                .param("nguoiTaoLich", nguoiDungId)
                .param("chiThongBao", chiThongBao)
                .update();
    }

    public int themKhach(Integer lichHopId, Integer cuocHopId) {
        return jdbc.sql("""
                INSERT INTO phan_hoi_doi_lich (lich_hop_id, khach_moi_cuoc_hop_id, bat_buoc)
                SELECT :lich, tv.khach_moi_cuoc_hop_id, NULL
                FROM khach_moi_cuoc_hop tv JOIN khach_moi km ON km.khach_moi_id = tv.khach_moi_id
                WHERE tv.cuoc_hop_id = :hop AND (tv.trang_thai_moi IN ('CHO_PHAN_HOI', 'DONG_Y') OR (tv.trang_thai_moi='TU_CHOI' AND tv.nhan_doi_lich=1))
                  AND km.trang_thai = 'HOAT_DONG'
                """).param("lich", lichHopId).param("hop", cuocHopId).update();
    }

    public List<NguoiNhanDoiLich> layNguoiNhan(Integer lichHopId) {
        return jdbc.sql("""
                SELECT nguoi_dung_id, %s AS bat_buoc FROM phan_hoi_doi_lich p WHERE lich_hop_id = ? AND nguoi_dung_id IS NOT NULL
                """.formatted(BAT_BUOC)).param(lichHopId).query(NguoiNhanDoiLich.class).list();
    }

    public List<NguoiNhanDoiLich> layNguoiNhanEmail(Integer lichHopId) {
        return jdbc.sql("""
                SELECT p.nguoi_dung_id, %s AS bat_buoc FROM phan_hoi_doi_lich p
                JOIN lich_su_gui_thong_bao e ON e.su_kien = 'DOI_LICH' AND e.lich_hop_id = p.lich_hop_id AND e.loai = 'NOI_BO'
                    AND e.nguoi_nhan_id = p.nguoi_dung_id
                WHERE p.lich_hop_id = ?
                """.formatted(BAT_BUOC)).param(lichHopId).query(NguoiNhanDoiLich.class).list();
    }

    public int ghiPhanHoi(boolean dongY, Integer lichHopId, Integer nguoiDungId) {
        return jdbc
                .sql("""
                UPDATE phan_hoi_doi_lich p SET dong_y = :dongY, thoi_gian_phan_hoi = CURRENT_TIMESTAMP
                WHERE lich_hop_id = :lich AND nguoi_dung_id = :nguoi AND %s = 1
                """.formatted(BAT_BUOC))
                .param("dongY", dongY)
                .param("lich", lichHopId)
                .param("nguoi", nguoiDungId)
                .update();
    }

    public List<PhanHoiDoiLich> layPhanHoiBatBuoc(Integer lichHopId) {
        return jdbc
                .sql("""
                SELECT p.nguoi_dung_id, NULL AS khach_moi_cuoc_hop_id, nd.ho_ten, p.dong_y
                FROM phan_hoi_doi_lich p JOIN nguoi_dung nd ON nd.nguoi_dung_id = p.nguoi_dung_id
                WHERE p.lich_hop_id = :lich AND %s = 1
                UNION ALL
                SELECT NULL, k.khach_moi_cuoc_hop_id, km.ho_ten, k.dong_y
                FROM phan_hoi_doi_lich k
                JOIN khach_moi_cuoc_hop kmch ON kmch.khach_moi_cuoc_hop_id = k.khach_moi_cuoc_hop_id
                JOIN khach_moi km ON km.khach_moi_id = kmch.khach_moi_id
                WHERE k.lich_hop_id = :lich
                ORDER BY khach_moi_cuoc_hop_id, ho_ten
                """.formatted(BAT_BUOC))
                .param("lich", lichHopId)
                .query(PhanHoiDoiLich.class)
                .list();
    }

    public List<PhanHoiDoiLich> layNguoiChiThongBao(Integer lichHopId) {
        return jdbc
                .sql("""
                SELECT p.nguoi_dung_id, NULL AS khach_moi_cuoc_hop_id, nd.ho_ten, p.dong_y
                FROM phan_hoi_doi_lich p JOIN nguoi_dung nd ON nd.nguoi_dung_id = p.nguoi_dung_id
                WHERE p.lich_hop_id = :lich AND %s = 0
                ORDER BY nd.ho_ten
                """.formatted(BAT_BUOC))
                .param("lich", lichHopId)
                .query(PhanHoiDoiLich.class)
                .list();
    }

    public TienDoDoiLich demPhanHoiDoiLich(Integer lichHopId) {
        return jdbc
                .sql("""
                SELECT COUNT(*) AS tong, COUNT(CASE WHEN dong_y = 1 THEN 1 END) AS dong_y,
                       COUNT(CASE WHEN dong_y = 0 THEN 1 END) AS tu_choi
                FROM (
                    SELECT dong_y FROM phan_hoi_doi_lich p WHERE lich_hop_id = :lich AND nguoi_dung_id IS NOT NULL AND %s = 1
                    UNION ALL
                    SELECT dong_y FROM phan_hoi_doi_lich WHERE lich_hop_id = :lich AND khach_moi_cuoc_hop_id IS NOT NULL
                ) p
                """.formatted(BAT_BUOC))
                .param("lich", lichHopId)
                .query(TienDoDoiLich.class)
                .single();
    }

    public int dongBoThanhVien(Integer cuocHopId, Integer lichHopId) {
        return jdbc.sql("""
                UPDATE thanh_vien_cuoc_hop tv
                JOIN phan_hoi_doi_lich p ON p.nguoi_dung_id = tv.nguoi_dung_id
                JOIN lich_hop l ON l.lich_hop_id=p.lich_hop_id AND l.nguoi_de_xuat_id<>tv.nguoi_dung_id
                SET tv.trang_thai_moi = CASE p.dong_y
                    WHEN 1 THEN 'DA_XAC_NHAN' WHEN 0 THEN 'TU_CHOI' ELSE 'CHO_PHAN_HOI' END,
                    tv.loai_phan_hoi = CASE p.dong_y WHEN 1 THEN 'XAC_NHAN' WHEN 0 THEN 'TU_CHOI' ELSE NULL END,
                    tv.ly_do_phan_hoi = NULL,
                    tv.thoi_gian_phan_hoi = p.thoi_gian_phan_hoi,
                    tv.phien_ban_loi_moi = tv.phien_ban_loi_moi + 1
                WHERE tv.cuoc_hop_id = :hop AND p.lich_hop_id = :lich
                  AND tv.vai_tro_tai_cuoc_hop = 'THAM_DU'
                  AND tv.trang_thai_moi IN ('CHO_PHAN_HOI', 'DA_XAC_NHAN')
                """).param("hop", cuocHopId).param("lich", lichHopId).update();
    }

    public int dongBoKhach(Integer cuocHopId, Integer lichHopId) {
        return jdbc.sql("""
                UPDATE khach_moi_cuoc_hop km
                JOIN phan_hoi_doi_lich p ON p.khach_moi_cuoc_hop_id = km.khach_moi_cuoc_hop_id
                SET km.trang_thai_moi = CASE p.dong_y
                    WHEN 1 THEN 'DONG_Y' WHEN 0 THEN 'TU_CHOI' ELSE IF(km.trang_thai_moi='TU_CHOI','TU_CHOI','CHO_PHAN_HOI') END
                WHERE km.cuoc_hop_id = :hop AND p.lich_hop_id = :lich
                  AND (km.trang_thai_moi IN ('CHO_PHAN_HOI', 'DONG_Y') OR (km.trang_thai_moi='TU_CHOI' AND km.nhan_doi_lich=1))
                """).param("hop", cuocHopId).param("lich", lichHopId).update();
    }

    public int datLaiThanhVien(Integer cuocHopId) {
        return jdbc.sql("""
                UPDATE thanh_vien_cuoc_hop SET trang_thai_tham_du = 'CHUA_DIEM_DANH',
                    thoi_gian_diem_danh = NULL, thoi_gian_doi_chieu_diem_danh = NULL
                WHERE cuoc_hop_id = :hop AND thoi_gian_tu_diem_danh IS NULL AND thoi_gian_roi_cuoc_hop IS NULL
                """).param("hop", cuocHopId).update();
    }

    public int datLaiKhach(Integer cuocHopId) {
        return jdbc.sql("""
                UPDATE khach_moi_cuoc_hop SET trang_thai_tham_du = 'CHUA_DIEM_DANH', thoi_gian_diem_danh = NULL
                WHERE cuoc_hop_id = :hop
                """).param("hop", cuocHopId).update();
    }
}
