package com.example.demo.repository;

import com.example.demo.dto.response.BauChonResponses.DeCu;
import com.example.demo.entity.UngVienBau;
import com.example.demo.model.BauChonModel.UngVienVong;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface UngVienBauRepository extends Repository<UngVienBau, Integer> {

    @Query("""
            SELECT COUNT(c) > 0 FROM CuTriDeCu c WHERE c.cuocBauId = :bau AND c.nguoiDungId = :nguoi
            """)
    boolean laCuTriDeCu(@Param("bau") Integer bau, @Param("nguoi") Integer nguoi);

    @Query("""
            SELECT new com.example.demo.dto.response.BauChonResponses$DeCu(
                u.ungVienId, u.nguoiDungId, u.hoTen, u.donVi, u.chucVu, u.trangThai, u.lyDo,
                CAST((SELECT COUNT(d) FROM DeCuUngVien d WHERE d.ungVienId = u.ungVienId) AS integer),
                EXISTS (SELECT d FROM DeCuUngVien d WHERE d.ungVienId = u.ungVienId AND d.nguoiDeCuId = :nguoi))
            FROM UngVienBau u WHERE u.cuocBau.cuocBauId = :bau
              AND (:chuTri = true OR u.trangThai = 'DA_DUYET' OR EXISTS (
                  SELECT d FROM DeCuUngVien d WHERE d.ungVienId = u.ungVienId AND d.nguoiDeCuId = :nguoi))
            ORDER BY u.ungVienId
            """)
    List<DeCu> layDeCu(
            @Param("bau") Integer bau,
            @Param("nguoi") Integer nguoi,
            @Param("chuTri") boolean chuTri);

    @Query("""
            SELECT new com.example.demo.model.BauChonModel$UngVienVong(
                u.ungVienId, CASE WHEN u.nguoiDungId IS NULL
                    THEN CONCAT(u.hoTen, ' · ', u.donVi, CASE WHEN u.chucVu = '' THEN '' ELSE CONCAT(' · ', u.chucVu) END)
                    ELSE u.hoTen END)
            FROM UngVienBau u WHERE u.cuocBau.cuocBauId = :bau AND u.trangThai = 'DA_DUYET' ORDER BY u.ungVienId
            """)
    List<UngVienVong> ungVienDaDuyet(@Param("bau") Integer bau);
}
