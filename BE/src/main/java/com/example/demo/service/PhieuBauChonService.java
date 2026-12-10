package com.example.demo.service;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import com.example.demo.service.BauChonService.*;

@Service
@RequiredArgsConstructor
public class PhieuBauChonService {
    private final JdbcClient jdbc;

    ThongKeVong thongKeVong(Integer vongId) {
        return jdbc.sql("""
                SELECT (SELECT COUNT(*) FROM cu_tri_vong_bau WHERE vong_bau_id = :vong) AS so_cu_tri,
                    (SELECT COUNT(*) FROM phieu_bau WHERE vong_bau_id = :vong) AS so_da_bo_phieu
                """).param("vong", vongId).query(ThongKeVong.class).single();
    }

    void ganCuTri(int vongId, List<Integer> cuTriIds) {
        for (Integer id : cuTriIds) {
            jdbc.sql("INSERT INTO cu_tri_vong_bau (vong_bau_id, nguoi_dung_id) VALUES (?, ?)")
                    .params(vongId, id).update();
        }
    }

    void luuPhieu(int vongId, int nguoiDungId, List<Integer> luaChon) {
        jdbc.sql("INSERT INTO phieu_bau (vong_bau_id, nguoi_bo_phieu_id) VALUES (?, ?)")
                .params(vongId, nguoiDungId).update();
        for (Integer id : luaChon) {
            jdbc.sql("INSERT INTO lua_chon_phieu_bau (vong_bau_id, nguoi_bo_phieu_id, ung_vien_id) VALUES (?, ?, ?)")
                    .params(vongId, nguoiDungId, id).update();
        }
    }

    boolean coQuyenBoPhieu(Integer vongId, Integer nguoiDungId) {
        return jdbc.sql("SELECT EXISTS(SELECT 1 FROM cu_tri_vong_bau WHERE vong_bau_id = ? AND nguoi_dung_id = ?)")
                .params(vongId, nguoiDungId).query(Boolean.class).single();
    }

    boolean daBoPhieu(Integer vongId, Integer nguoiDungId) {
        return jdbc.sql("SELECT EXISTS(SELECT 1 FROM phieu_bau WHERE vong_bau_id = ? AND nguoi_bo_phieu_id = ?)")
                .params(vongId, nguoiDungId).query(Boolean.class).single();
    }

    List<UngVien> xepHang(int vongId) {
        return jdbc.sql("""
                SELECT u.ung_vien_id, u.ho_ten, COUNT(l.ung_vien_id) AS so_luot_chon, u.ket_qua
                FROM ung_vien_vong_bau u LEFT JOIN lua_chon_phieu_bau l
                  ON l.vong_bau_id = u.vong_bau_id AND l.ung_vien_id = u.ung_vien_id
                WHERE u.vong_bau_id = ?
                GROUP BY u.ung_vien_id, u.ho_ten, u.ket_qua
                ORDER BY so_luot_chon DESC, u.ung_vien_id
                """).param(vongId).query(UngVien.class).list();
    }

    void ghiKetQua(int vongId, UngVien ungVien, String ketQua) {
            jdbc.sql("""
                    UPDATE ung_vien_vong_bau SET so_luot_chon = ?, ket_qua = ?
                    WHERE vong_bau_id = ? AND ung_vien_id = ?
                    """).params(ungVien.soLuotChon(), ketQua, vongId, ungVien.ungVienId()).update();
    }

}
