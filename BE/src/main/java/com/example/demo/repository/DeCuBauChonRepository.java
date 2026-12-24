package com.example.demo.repository;

import com.example.demo.dto.response.BauChonResponses.DeCu;
import com.example.demo.dto.response.BauChonResponses.Nguoi;
import com.example.demo.model.BauChonModel.UngVienVong;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class DeCuBauChonRepository {
    private final JdbcClient jdbc;

    public Boolean laCuTriDeCu(Integer bauId, Integer nguoiId) {
        return jdbc
                .sql(
                        "SELECT EXISTS(SELECT 1 FROM cu_tri_de_cu WHERE cuoc_bau_id=? AND nguoi_dung_id=?)")
                .params(bauId, nguoiId)
                .query(Boolean.class)
                .single();
    }

    public List<DeCu> layDeCu(Integer bauId, Integer nguoiId, boolean chuTri) {
        return jdbc
                .sql("""
                SELECT u.ung_vien_id, u.nguoi_dung_id, u.ho_ten, u.don_vi, u.chuc_vu, u.trang_thai, u.ly_do,
                    (SELECT COUNT(*) FROM de_cu_ung_vien d WHERE d.ung_vien_id=u.ung_vien_id) AS so_nguoi_de_cu,
                    EXISTS(SELECT 1 FROM de_cu_ung_vien d WHERE d.ung_vien_id=u.ung_vien_id AND d.nguoi_de_cu_id=:nguoi) AS do_toi_de_cu
                FROM ung_vien_bau u WHERE u.cuoc_bau_id=:bau AND
                    (:chuTri OR u.trang_thai='DA_DUYET' OR EXISTS(SELECT 1 FROM de_cu_ung_vien d
                    WHERE d.ung_vien_id=u.ung_vien_id AND d.nguoi_de_cu_id=:nguoi))
                ORDER BY u.ung_vien_id
                """)
                .param("bau", bauId)
                .param("nguoi", nguoiId)
                .param("chuTri", chuTri)
                .query(DeCu.class)
                .list();
    }

    public int taoUngVien(
            Integer bauId,
            Integer nguoiId,
            String ten,
            String donVi,
            String chucVu,
            String trangThai,
            KeyHolder key) {
        return jdbc
                .sql("""
                INSERT INTO ung_vien_bau (cuoc_bau_id,nguoi_dung_id,ho_ten,don_vi,chuc_vu,trang_thai)
                VALUES (:bau,:nguoi,:ten,:dv,:cv,:tt)
                """)
                .param("bau", bauId)
                .param("nguoi", nguoiId, java.sql.Types.INTEGER)
                .param("ten", ten)
                .param("dv", donVi)
                .param("cv", chucVu)
                .param("tt", trangThai)
                .update(key, "ung_vien_id");
    }

    public List<UngVienVong> ungVienDaDuyet(Integer bauId) {
        return jdbc
                .sql(
                        "SELECT ung_vien_id, CASE WHEN nguoi_dung_id IS NULL THEN CONCAT(ho_ten, ' · ', don_vi, IF(chuc_vu='','',CONCAT(' · ',chuc_vu))) ELSE ho_ten END AS ho_ten FROM ung_vien_bau WHERE cuoc_bau_id=? AND trang_thai='DA_DUYET' ORDER BY ung_vien_id")
                .param(bauId)
                .query(UngVienVong.class)
                .list();
    }

    public List<Nguoi> layNguoiHoatDong() {
        return jdbc
                .sql(
                        "SELECT nguoi_dung_id, ho_ten FROM nguoi_dung WHERE trang_thai = 'HOAT_DONG' ORDER BY ho_ten")
                .query(Nguoi.class)
                .list();
    }
}
