package com.example.demo.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class VongBauChonRepository {
    private final JdbcClient jdbc;

    public int taoVong(
            Integer cuocBauId,
            Integer vongTruocId,
            Integer soVong,
            Integer soNguoiDuocChon,
            Integer soLuaChon,
            String kieuLuaChon,
            KeyHolder khoa) {
        return jdbc
                .sql("""
                INSERT INTO vong_bau (cuoc_bau_id, vong_truoc_id, so_vong, so_lua_chon_moi_phieu, so_nguoi_duoc_chon, kieu_lua_chon)
                VALUES (:cuocBauId, :vongTruocId, :soVong, :soLuaChon, :soSuat, :kieu)
                """)
                .param("cuocBauId", cuocBauId)
                .param("vongTruocId", vongTruocId, java.sql.Types.INTEGER)
                .param("soVong", soVong)
                .param("soSuat", soNguoiDuocChon)
                .param("soLuaChon", soLuaChon)
                .param("kieu", kieuLuaChon)
                .update(khoa, "vong_bau_id");
    }

    public int themUngVien(Integer vongId, Integer ungVienId, String hoTen) {
        return jdbc
                .sql(
                        "INSERT INTO ung_vien_vong_bau (vong_bau_id, ung_vien_id, ho_ten) VALUES (?, ?, ?)")
                .params(vongId, ungVienId, hoTen)
                .update();
    }
}
