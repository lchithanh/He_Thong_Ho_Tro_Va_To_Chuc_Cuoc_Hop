package com.example.demo.repository;

import com.example.demo.dto.response.BauChonResponses.ThongKeVong;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class PhieuBauChonRepository {
    private final JdbcClient jdbc;

    public ThongKeVong thongKeVong(Integer vongId) {
        return jdbc.sql("""
                SELECT (SELECT COUNT(*) FROM cu_tri_vong_bau WHERE vong_bau_id = :vong) AS so_cu_tri,
                    (SELECT COUNT(*) FROM phieu_bau WHERE vong_bau_id = :vong) AS so_da_bo_phieu
                """).param("vong", vongId).query(ThongKeVong.class).single();
    }

    public int ganCuTri(Integer vongId, Integer id) {
        return jdbc
                .sql("INSERT INTO cu_tri_vong_bau (vong_bau_id, nguoi_dung_id) VALUES (?, ?)")
                .params(vongId, id)
                .update();
    }

    public int danhDauDaBoPhieuKin(Integer vongId, Integer nguoiDungId) {
        return jdbc.sql("""
                    UPDATE cu_tri_vong_bau SET da_bo_phieu_kin = 1
                    WHERE vong_bau_id = ? AND nguoi_dung_id = ? AND da_bo_phieu_kin = 0
                    """).params(vongId, nguoiDungId).update();
    }

    public int luuPhieuKin(Integer vongId, String maPhieu) {
        return jdbc
                .sql(
                        "INSERT INTO phieu_bau (vong_bau_id, ma_phieu, nguoi_bo_phieu_id, thoi_gian_gui) VALUES (?, ?, NULL, NULL)")
                .params(vongId, maPhieu)
                .update();
    }

    public int luuLuaChonKin(Integer vongId, String maPhieu, Integer id) {
        return jdbc
                .sql(
                        "INSERT INTO lua_chon_phieu_bau (vong_bau_id, ma_phieu, nguoi_bo_phieu_id, ung_vien_id) VALUES (?, ?, NULL, ?)")
                .params(vongId, maPhieu, id)
                .update();
    }

    public int luuPhieuCongKhai(Integer vongId, String maPhieu, Integer nguoiDungId) {
        return jdbc
                .sql(
                        "INSERT INTO phieu_bau (vong_bau_id, ma_phieu, nguoi_bo_phieu_id) VALUES (?, ?, ?)")
                .params(vongId, maPhieu, nguoiDungId)
                .update();
    }

    public int luuLuaChonCongKhai(Integer vongId, String maPhieu, Integer nguoiDungId, Integer id) {
        return jdbc
                .sql(
                        "INSERT INTO lua_chon_phieu_bau (vong_bau_id, ma_phieu, nguoi_bo_phieu_id, ung_vien_id) VALUES (?, ?, ?, ?)")
                .params(vongId, maPhieu, nguoiDungId, id)
                .update();
    }

    public Boolean phieuKinNhatQuan(Integer vongId) {
        return jdbc.sql("""
                SELECT (SELECT COUNT(*) FROM cu_tri_vong_bau WHERE vong_bau_id = :vong AND da_bo_phieu_kin = 1)
                    = (SELECT COUNT(*) FROM phieu_bau WHERE vong_bau_id = :vong)
                    AND NOT EXISTS (SELECT 1 FROM phieu_bau WHERE vong_bau_id = :vong
                        AND (nguoi_bo_phieu_id IS NOT NULL OR thoi_gian_gui IS NOT NULL))
                    AND NOT EXISTS (SELECT 1 FROM lua_chon_phieu_bau WHERE vong_bau_id = :vong AND nguoi_bo_phieu_id IS NOT NULL)
                """).param("vong", vongId).query(Boolean.class).single();
    }

    public int ghiKetQua(Integer soLuotChon, String ketQua, Integer vongId, Integer ungVienId) {
        return jdbc.sql("""
                    UPDATE ung_vien_vong_bau SET so_luot_chon = ?, ket_qua = ?
                    WHERE vong_bau_id = ? AND ung_vien_id = ?
                    """).params(soLuotChon, ketQua, vongId, ungVienId).update();
    }
}
