package com.example.demo.repository;

import com.example.demo.dto.response.BauChonResponses.PhieuCongKhai;
import com.example.demo.dto.response.BauChonResponses.UngVien;
import com.example.demo.entity.PhieuBau;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface PhieuBauRepository extends Repository<PhieuBau, PhieuBau.Khoa> {

    @Query("""
            SELECT COUNT(c) > 0 FROM CuTriVongBau c WHERE c.vongBauId = :vong AND c.nguoiDungId = :nguoi
            """)
    boolean coQuyenBoPhieu(@Param("vong") Integer vong, @Param("nguoi") Integer nguoi);

    @Query("""
            SELECT COUNT(c) > 0 FROM CuTriVongBau c
            WHERE c.vongBauId = :vong AND c.nguoiDungId = :nguoi
              AND (c.daBoPhieuKin = true OR EXISTS (
                  SELECT p FROM PhieuBau p WHERE p.vongBauId = c.vongBauId AND p.nguoiBoPhieuId = c.nguoiDungId))
            """)
    boolean daBoPhieu(@Param("vong") Integer vong, @Param("nguoi") Integer nguoi);

    @Query("""
            SELECT new com.example.demo.dto.response.BauChonResponses$UngVien(
                u.ungVienId, u.hoTen, CAST(COUNT(l.ungVienId) AS integer), u.ketQua)
            FROM UngVienVongBau u LEFT JOIN LuaChonPhieuBau l
              ON l.vongBauId = u.vongBauId AND l.ungVienId = u.ungVienId
            WHERE u.vongBauId = :vong
            GROUP BY u.ungVienId, u.hoTen, u.ketQua
            ORDER BY COUNT(l.ungVienId) DESC, u.ungVienId
            """)
    List<UngVien> xepHang(@Param("vong") Integer vong);

    @Query("""
            SELECT new com.example.demo.dto.response.BauChonResponses$PhieuCongKhai(
                p.nguoiBoPhieuId, n.hoTen, l.ungVienId)
            FROM PhieuBau p JOIN VongBau v ON v.vongBauId = p.vongBauId
            JOIN v.cuocBau b
            JOIN NguoiDung n ON n.nguoiDungId = p.nguoiBoPhieuId
            JOIN LuaChonPhieuBau l ON l.vongBauId = p.vongBauId AND l.maPhieu = p.maPhieu
            WHERE p.vongBauId = :vong AND b.cheDoBauChon = 'CONG_KHAI'
              AND v.trangThai IN ('DA_CHOT', 'CHO_PHAN_DINH')
            ORDER BY n.hoTen, p.nguoiBoPhieuId, l.ungVienId
            """)
    List<PhieuCongKhai> phieuCongKhai(@Param("vong") Integer vong);
}
