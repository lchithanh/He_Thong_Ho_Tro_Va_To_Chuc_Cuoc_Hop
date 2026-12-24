package com.example.demo.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class GoiYLichHopRepository {
    private final JdbcClient jdbc;

    public record LichBan(int id, LocalDateTime batDau, LocalDateTime ketThuc) {
    }

    // Tính cả chủ trì và thư ký khi chưa có trong danh sách thành viên.
    public List<Integer> layThanhVienDuKien(Integer hop) {
        return jdbc.sql("""
                SELECT DISTINCT nd.nguoi_dung_id
                FROM nguoi_dung nd JOIN cuoc_hop ch ON (
                    ch.nguoi_chu_tri_id = nd.nguoi_dung_id OR ch.thu_ky_cuoc_hop_id = nd.nguoi_dung_id
                    OR EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv
                        WHERE tv.cuoc_hop_id = ch.cuoc_hop_id AND tv.nguoi_dung_id = nd.nguoi_dung_id
                        AND tv.trang_thai_moi IN ('DA_XAC_NHAN', 'CHO_PHAN_HOI'))
                    OR EXISTS (SELECT 1 FROM thanh_phan_de_xuat tp
                        WHERE tp.de_xuat_id = ch.de_xuat_id AND tp.nguoi_dung_id = nd.nguoi_dung_id
                        AND NOT EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv0
                            WHERE tv0.cuoc_hop_id = ch.cuoc_hop_id AND tv0.nguoi_dung_id = nd.nguoi_dung_id)))
                WHERE ch.cuoc_hop_id = :hop
                """).param("hop", hop).query(Integer.class).list();
    }

    public int demKhachMoiDuKien(Integer hop) {
        return jdbc.sql("""
                SELECT COUNT(*) FROM khach_moi_cuoc_hop
                WHERE cuoc_hop_id = :hop AND trang_thai_moi NOT IN ('TU_CHOI','DA_HUY')
                """).param("hop", hop).query(Integer.class).single();
    }

    public List<LichBan> layLichBanThanhVien(
            Integer hop,
            List<Integer> thanhVien,
            LocalDateTime dau,
            LocalDateTime cuoi) {
        if (thanhVien.isEmpty())
            return List.of();
        return jdbc
                .sql("""
                SELECT DISTINCT nd.nguoi_dung_id AS id, l.thoi_gian_bat_dau AS bat_dau, l.thoi_gian_ket_thuc AS ket_thuc
                FROM nguoi_dung nd JOIN cuoc_hop ch ON (
                    ch.nguoi_chu_tri_id = nd.nguoi_dung_id OR ch.thu_ky_cuoc_hop_id = nd.nguoi_dung_id
                    OR EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv
                        WHERE tv.cuoc_hop_id = ch.cuoc_hop_id AND tv.nguoi_dung_id = nd.nguoi_dung_id
                        AND tv.trang_thai_moi IN ('DA_XAC_NHAN', 'CHO_PHAN_HOI'))
                    OR EXISTS (SELECT 1 FROM thanh_phan_de_xuat tp
                        WHERE tp.de_xuat_id = ch.de_xuat_id AND tp.nguoi_dung_id = nd.nguoi_dung_id
                        AND NOT EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv0
                            WHERE tv0.cuoc_hop_id = ch.cuoc_hop_id AND tv0.nguoi_dung_id = nd.nguoi_dung_id)))
                JOIN lich_hop l ON l.cuoc_hop_id = ch.cuoc_hop_id
                WHERE nd.nguoi_dung_id IN (:nguoi) AND ch.cuoc_hop_id <> :hop
                    AND ch.trang_thai NOT IN ('DA_HUY','DA_KET_THUC')
                    AND l.trang_thai = 'DA_XAC_NHAN' AND l.thoi_gian_bat_dau < :cuoi AND l.thoi_gian_ket_thuc > :dau
                """)
                .param("nguoi", thanhVien)
                .param("hop", hop)
                .param("dau", dau)
                .param("cuoi", cuoi)
                .query(
                        (rs, i) -> new LichBan(
                                rs.getInt("id"),
                                rs.getObject("bat_dau", LocalDateTime.class),
                                rs.getObject("ket_thuc", LocalDateTime.class)))
                .list();
    }

    public List<LichBan> layLichBanPhong(
            int lichDangDungId,
            LocalDateTime dau,
            LocalDateTime cuoi) {
        return jdbc
                .sql("""
                SELECT phong_hop_id AS id, thoi_gian_bat_dau AS bat_dau, thoi_gian_ket_thuc AS ket_thuc
                FROM lich_hop
                WHERE phong_hop_id IS NOT NULL AND lich_hop_id <> :lichCu AND trang_thai = 'DA_XAC_NHAN'
                AND thoi_gian_bat_dau < :cuoi AND thoi_gian_ket_thuc > :dau
                """)
                .param("lichCu", lichDangDungId)
                .param("dau", dau)
                .param("cuoi", cuoi)
                .query(
                        (rs, i) -> new LichBan(
                                rs.getInt("id"),
                                rs.getObject("bat_dau", LocalDateTime.class),
                                rs.getObject("ket_thuc", LocalDateTime.class)))
                .list();
    }
}
