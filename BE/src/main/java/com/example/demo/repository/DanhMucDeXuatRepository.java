package com.example.demo.repository;

import com.example.demo.dto.response.DanhMucDeXuatResponses.NhanSuDeXuat;
import com.example.demo.dto.response.DanhMucDeXuatResponses.PhongHopDeXuat;
import com.example.demo.entity.PhongHop;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

public interface DanhMucDeXuatRepository extends Repository<PhongHop, Integer> {

    // FIELD giữ thứ tự cấp nhân sự theo nghiệp vụ trên MySQL.
    @Query(value = """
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
            """, nativeQuery = true)
    List<NhanSuDeXuat> layNhanSu();

    @Query("""
            SELECT new com.example.demo.dto.response.DanhMucDeXuatResponses$PhongHopDeXuat(
                p.phongHopId, p.tenPhongHop, p.viTri)
            FROM PhongHop p WHERE p.trangThai = 'SAN_SANG'
            ORDER BY p.tenPhongHop, p.phongHopId
            """)
    List<PhongHopDeXuat> layPhongHop();
}
