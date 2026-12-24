package com.example.demo.repository;

import com.example.demo.dto.response.BauChonResponses.PhieuCongKhai;
import com.example.demo.dto.response.BauChonResponses.ThongKeVong;
import com.example.demo.dto.response.BauChonResponses.UngVien;
import java.util.List;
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

    public Boolean coQuyenBoPhieu(Integer vongId, Integer nguoiDungId) {
        return jdbc
                .sql(
                        "SELECT EXISTS(SELECT 1 FROM cu_tri_vong_bau WHERE vong_bau_id = ? AND nguoi_dung_id = ?)")
                .params(vongId, nguoiDungId)
                .query(Boolean.class)
                .single();
    }

    public Boolean daBoPhieu(Integer vongId, Integer nguoiDungId) {
        return jdbc
                .sql("""
                SELECT EXISTS(SELECT 1 FROM cu_tri_vong_bau c
                   WHERE c.vong_bau_id = :vong AND c.nguoi_dung_id = :nguoi
                     AND (c.da_bo_phieu_kin = 1 OR EXISTS (
                         SELECT 1 FROM phieu_bau p WHERE p.vong_bau_id = c.vong_bau_id
                             AND p.nguoi_bo_phieu_id = c.nguoi_dung_id)))
                """)
                .param("vong", vongId)
                .param("nguoi", nguoiDungId)
                .query(Boolean.class)
                .single();
    }

    public List<UngVien> xepHang(Integer vongId) {
        return jdbc.sql("""
                SELECT u.ung_vien_id, u.ho_ten, COUNT(l.ung_vien_id) AS so_luot_chon, u.ket_qua
                FROM ung_vien_vong_bau u LEFT JOIN lua_chon_phieu_bau l
                  ON l.vong_bau_id = u.vong_bau_id AND l.ung_vien_id = u.ung_vien_id
                WHERE u.vong_bau_id = :vong
                GROUP BY u.ung_vien_id, u.ho_ten, u.ket_qua
                ORDER BY so_luot_chon DESC, u.ung_vien_id
                """).param("vong", vongId).query(UngVien.class).list();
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

    public List<PhieuCongKhai> phieuCongKhai(Integer vongId) {
        return jdbc.sql("""
                SELECT p.nguoi_bo_phieu_id AS nguoi_dung_id, nd.ho_ten, l.ung_vien_id
                FROM phieu_bau p JOIN vong_bau v ON v.vong_bau_id = p.vong_bau_id
                JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                JOIN nguoi_dung nd ON nd.nguoi_dung_id = p.nguoi_bo_phieu_id
                JOIN lua_chon_phieu_bau l ON l.vong_bau_id = p.vong_bau_id AND l.ma_phieu = p.ma_phieu
                WHERE p.vong_bau_id = ? AND b.che_do_bau_chon = 'CONG_KHAI'
                    AND v.trang_thai IN ('DA_CHOT', 'CHO_PHAN_DINH')
                ORDER BY nd.ho_ten, p.nguoi_bo_phieu_id, l.ung_vien_id
                """).param(vongId).query(PhieuCongKhai.class).list();
    }

    public int ghiKetQua(Integer soLuotChon, String ketQua, Integer vongId, Integer ungVienId) {
        return jdbc.sql("""
                    UPDATE ung_vien_vong_bau SET so_luot_chon = ?, ket_qua = ?
                    WHERE vong_bau_id = ? AND ung_vien_id = ?
                    """).params(soLuotChon, ketQua, vongId, ungVienId).update();
    }
}
