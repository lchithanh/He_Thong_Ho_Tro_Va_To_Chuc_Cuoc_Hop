package com.example.demo.repository;

import com.example.demo.dto.response.DanhMucDeXuatResponses.NhanSuDeXuat;
import com.example.demo.dto.response.DanhMucDeXuatResponses.PhongHopDeXuat;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class DanhMucDeXuatRepository {
    private final JdbcClient jdbc;

    public List<NhanSuDeXuat> layNhanSu() {
        return jdbc.sql("""
                SELECT nd.nguoi_dung_id, nd.ho_ten, pb.phong_ban_id, pb.ten_phong_ban, nd.chuc_danh_hien_thi AS chuc_vu,
                    CASE WHEN vt.ma_vai_tro = 'LANH_DAO' THEN 'LANH_DAO'
                         WHEN pb.truong_phong_id = nd.nguoi_dung_id THEN 'TRUONG_PHONG'
                         ELSE 'CAN_BO' END AS cap_nhan_su
                FROM nguoi_dung nd
                JOIN nguoi_dung_vai_tro nvt ON nvt.nguoi_dung_id = nd.nguoi_dung_id
                JOIN vai_tro vt ON vt.vai_tro_id = nvt.vai_tro_id AND vt.trang_thai = 'HOAT_DONG'
                LEFT JOIN phong_ban pb ON pb.phong_ban_id = nd.phong_ban_id AND pb.trang_thai = 'HOAT_DONG'
                WHERE nd.trang_thai = 'HOAT_DONG' AND vt.ma_vai_tro IN ('LANH_DAO', 'THU_KY', 'CAN_BO')
                ORDER BY FIELD(cap_nhan_su, 'LANH_DAO', 'TRUONG_PHONG', 'CAN_BO'), pb.ten_phong_ban,
                    nd.ho_ten, nd.nguoi_dung_id
                """).query(NhanSuDeXuat.class).list();
    }

    public List<PhongHopDeXuat> layPhongHop() {
        return jdbc.sql("""
                SELECT phong_hop_id, ten_phong_hop, vi_tri FROM phong_hop
                WHERE trang_thai = 'SAN_SANG'
                ORDER BY ten_phong_hop, phong_hop_id
                """).query(PhongHopDeXuat.class).list();
    }
}
