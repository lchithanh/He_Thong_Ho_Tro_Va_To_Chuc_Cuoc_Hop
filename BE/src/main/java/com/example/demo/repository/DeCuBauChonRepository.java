package com.example.demo.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class DeCuBauChonRepository {
    private final JdbcClient jdbc;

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
}
