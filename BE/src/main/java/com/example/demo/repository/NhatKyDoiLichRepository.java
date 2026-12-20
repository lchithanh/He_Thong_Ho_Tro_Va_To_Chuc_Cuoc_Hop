package com.example.demo.repository;

import com.example.demo.dto.response.LichHopResponses.NhatKyDoiLich;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class NhatKyDoiLichRepository {
    private final JdbcClient jdbc;

    public List<NhatKyDoiLich> layNhatKy(Integer nguoiDungId) {
        return jdbc.sql("""
                SELECT l.lich_hop_id, ch.cuoc_hop_id, ch.tieu_de,
                    c.thoi_gian_bat_dau AS bat_dau_cu, c.thoi_gian_ket_thuc AS ket_thuc_cu, pc.ten_phong_hop AS ten_phong_cu,
                    l.thoi_gian_bat_dau AS bat_dau_moi, l.thoi_gian_ket_thuc AS ket_thuc_moi, pm.ten_phong_hop AS ten_phong_moi,
                    CASE
                        WHEN l.trang_thai = 'DA_HUY' AND ch.trang_thai = 'DA_HUY' THEN 'DA_HUY'
                        WHEN l.trang_thai = 'DA_HUY' THEN 'LICH_DA_HUY'
                        WHEN ls.hanh_dong IN ('PHE_DUYET', 'TU_CHOT_LICH_MOI')
                            OR l.trang_thai IN ('DA_XAC_NHAN', 'THAY_THE') THEN 'DA_CHOT'
                        WHEN ls.hanh_dong IN ('TU_DE_XUAT_LAI', 'YEU_CAU_CHINH_SUA') THEN 'CAN_DE_XUAT_LAI'
                        WHEN ls.hanh_dong IN ('TU_CHOI', 'TU_GIU_LICH_CU') OR l.trang_thai = 'TU_CHOI' THEN 'GIU_LICH_CU'
                        ELSE 'DA_HUY'
                    END AS ket_qua,
                    COALESCE(ls.thoi_gian_phe_duyet, l.thoi_gian_xac_nhan, ch.ngay_cap_nhat, l.ngay_tao) AS thoi_diem_xu_ly,
                    CASE WHEN ls.hanh_dong IN ('TU_CHOT_LICH_MOI', 'TU_GIU_LICH_CU', 'TU_DE_XUAT_LAI') THEN 'Hệ thống'
                        ELSE nd.ho_ten END AS nguoi_xu_ly,
                    COALESCE(ls.y_kien, l.ly_do_thay_doi) AS ghi_chu,
                    (SELECT p.bat_buoc FROM phan_hoi_doi_lich p WHERE p.lich_hop_id = l.lich_hop_id AND p.nguoi_dung_id = :nguoi) AS bat_buoc
                FROM lich_hop l JOIN lich_hop c ON c.lich_hop_id = l.lich_thay_the_id
                JOIN cuoc_hop ch ON ch.cuoc_hop_id = l.cuoc_hop_id
                LEFT JOIN phong_hop pc ON pc.phong_hop_id = c.phong_hop_id
                LEFT JOIN phong_hop pm ON pm.phong_hop_id = l.phong_hop_id
                LEFT JOIN lich_su_phe_duyet ls ON ls.lich_su_phe_duyet_id = (
                    SELECT m.lich_su_phe_duyet_id FROM lich_su_phe_duyet m
                    WHERE m.lich_hop_id = l.lich_hop_id AND m.loai_phe_duyet = 'LICH_HOP'
                        AND m.hanh_dong IN ('PHE_DUYET', 'TU_CHOT_LICH_MOI', 'TU_CHOI', 'TU_GIU_LICH_CU', 'TU_DE_XUAT_LAI', 'YEU_CAU_CHINH_SUA', 'HUY')
                    ORDER BY m.lich_su_phe_duyet_id DESC LIMIT 1
                )
                LEFT JOIN nguoi_dung nd ON nd.nguoi_dung_id = COALESCE(ls.nguoi_phe_duyet_id, l.nguoi_xac_nhan_id)
                WHERE l.la_lich_doi = 1 AND l.trang_thai IN ('DA_XAC_NHAN', 'THAY_THE', 'TU_CHOI', 'DA_HUY')
                    AND (l.nguoi_de_xuat_id = :nguoi OR l.nguoi_xac_nhan_id = :nguoi OR ch.nguoi_chu_tri_id = :nguoi
                        OR EXISTS (SELECT 1 FROM yeu_cau_phe_duyet y
                            WHERE y.yeu_cau_phe_duyet_id = (
                                SELECT MAX(gan_nhat.yeu_cau_phe_duyet_id) FROM yeu_cau_phe_duyet gan_nhat
                                WHERE gan_nhat.cuoc_hop_id = ch.cuoc_hop_id AND gan_nhat.loai_yeu_cau = 'KE_HOACH_CUOC_HOP'
                            ) AND y.nguoi_duyet_id = :nguoi AND y.trang_thai = 'DA_DUYET')
                        OR EXISTS (SELECT 1 FROM phan_hoi_doi_lich p WHERE p.lich_hop_id = l.lich_hop_id AND p.nguoi_dung_id = :nguoi))
                ORDER BY thoi_diem_xu_ly DESC, l.lich_hop_id DESC
                """).param("nguoi", nguoiDungId).query(NhatKyDoiLich.class).list();
    }
}
