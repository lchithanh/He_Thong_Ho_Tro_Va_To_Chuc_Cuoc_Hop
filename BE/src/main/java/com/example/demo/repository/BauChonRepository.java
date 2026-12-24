package com.example.demo.repository;

import com.example.demo.dto.request.BauChonRequests.CauHinhVong;
import com.example.demo.dto.response.BauChonResponses.CuocBau;
import com.example.demo.dto.response.BauChonResponses.LuotCanBau;
import com.example.demo.repository.projection.BauChonProjection.VongDangMo;
import com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class BauChonRepository {
    private final JdbcClient jdbc;

    public List<CuocBau> layDanhSach(Integer cuocHopId) {
        return jdbc.sql("""
                SELECT cuoc_bau_id, tieu_de, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu, kieu_de_cu, ly_do_huy_de_cu, che_do_bau_chon FROM cuoc_bau WHERE cuoc_hop_id = ? ORDER BY cuoc_bau_id DESC
                """).param(cuocHopId).query(CuocBau.class).list();
    }

    public List<Integer> layCuTriDeCu(Integer cuocBauId) {
        return jdbc
                .sql("SELECT nguoi_dung_id FROM cu_tri_de_cu WHERE cuoc_bau_id=?")
                .param(cuocBauId)
                .query(Integer.class)
                .list();
    }

    public List<CuocBau> layCuocBauTongHop(Integer cuocHopId) {
        return jdbc.sql("""
                SELECT cuoc_bau_id, tieu_de, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu,
                       kieu_de_cu, ly_do_huy_de_cu, che_do_bau_chon FROM cuoc_bau WHERE cuoc_hop_id = ? ORDER BY cuoc_bau_id
                """).param(cuocHopId).query(CuocBau.class).list();
    }

    public Optional<CuocBau> timCuocBau(Integer bauId, Integer hopId) {
        return jdbc.sql("""
                SELECT cuoc_bau_id, tieu_de, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu, kieu_de_cu, ly_do_huy_de_cu, che_do_bau_chon
                FROM cuoc_bau WHERE cuoc_bau_id=? AND cuoc_hop_id=?
                """).params(bauId, hopId).query(CuocBau.class).optional();
    }

    public Integer demDeCu(Integer bauId, Integer nguoiId) {
        return jdbc.sql("""
                SELECT COUNT(*) FROM de_cu_ung_vien d JOIN ung_vien_bau u ON u.ung_vien_id=d.ung_vien_id
                WHERE u.cuoc_bau_id=? AND d.nguoi_de_cu_id=?
                """).params(bauId, nguoiId).query(Integer.class).single();
    }

    public Optional<Integer> timUngVienNoiBo(Integer bauId, Integer id) {
        return jdbc
                .sql("SELECT ung_vien_id FROM ung_vien_bau WHERE cuoc_bau_id=? AND nguoi_dung_id=?")
                .params(bauId, id)
                .query(Integer.class)
                .optional();
    }

    public Optional<Integer> timUngVienNgoai(Integer bauId, String ten, String dv, String cv) {
        return jdbc.sql("""
                    SELECT ung_vien_id FROM ung_vien_bau WHERE cuoc_bau_id=? AND nguoi_dung_id IS NULL
                    AND LOWER(ho_ten)=LOWER(?) AND LOWER(don_vi)=LOWER(?) AND LOWER(chuc_vu)=LOWER(?)
                    """).params(bauId, ten, dv, cv).query(Integer.class).optional();
    }

    public Boolean daDeCu(Integer ungVienId, Integer nguoiId) {
        return jdbc
                .sql(
                        "SELECT EXISTS(SELECT 1 FROM de_cu_ung_vien WHERE ung_vien_id=? AND nguoi_de_cu_id=?)")
                .params(ungVienId, nguoiId)
                .query(Boolean.class)
                .single();
    }

    public int ghiDeCu(Integer ungVienId, Integer nguoiId) {
        return jdbc
                .sql("INSERT INTO de_cu_ung_vien (ung_vien_id,nguoi_de_cu_id) VALUES (?,?)")
                .params(ungVienId, nguoiId)
                .update();
    }

    public int duyetUngVien(String trangThai, String lyDo, Integer bauId, Integer ungVienId) {
        return jdbc
                .sql(
                        "UPDATE ung_vien_bau SET trang_thai=:tt, ly_do=:lydo WHERE cuoc_bau_id=:bau AND ung_vien_id=:uv AND trang_thai='CHO_DUYET'")
                .param("tt", trangThai)
                .param("lydo", lyDo, java.sql.Types.VARCHAR)
                .param("bau", bauId)
                .param("uv", ungVienId)
                .update();
    }

    public Boolean conChoDuyet(Integer bauId) {
        return jdbc
                .sql(
                        "SELECT EXISTS(SELECT 1 FROM ung_vien_bau WHERE cuoc_bau_id=? AND trang_thai='CHO_DUYET')")
                .param(bauId)
                .query(Boolean.class)
                .single();
    }

    public List<CauHinhVong> layCauHinhVong(Integer bauId) {
        return jdbc
                .sql(
                        "SELECT so_nguoi_duoc_chon,so_lua_chon_moi_phieu,kieu_lua_chon FROM cau_hinh_vong_bau WHERE cuoc_bau_id=? ORDER BY so_vong")
                .param(bauId)
                .query((rs, row) -> new CauHinhVong(rs.getInt(1), rs.getInt(2), rs.getString(3)))
                .list();
    }

    public int chotDeCu(Integer bauId) {
        return jdbc
                .sql("UPDATE cuoc_bau SET trang_thai_de_cu='DA_CHOT' WHERE cuoc_bau_id=?")
                .param(bauId)
                .update();
    }

    public int huyDeCu(String lyDo, Integer bauId) {
        return jdbc
                .sql(
                        "UPDATE cuoc_bau SET trang_thai_de_cu='DA_HUY',ly_do_huy_de_cu=? WHERE cuoc_bau_id=?")
                .params(lyDo, bauId)
                .update();
    }

    public List<CuocBau> layDeCuDangMo(Integer hopId) {
        return jdbc.sql("""
                SELECT cuoc_bau_id,tieu_de,cho_de_cu,trang_thai_de_cu,gioi_han_de_cu,kieu_de_cu,ly_do_huy_de_cu,che_do_bau_chon
                FROM cuoc_bau WHERE cuoc_hop_id=? AND trang_thai_de_cu='DANG_DE_CU'
                """).param(hopId).query(CuocBau.class).list();
    }

    public List<LuotCanBau> layLuotCanBau(Integer nguoiDungId) {
        return jdbc.sql("""
                SELECT v.vong_bau_id AS vong_id, b.tieu_de,
                    b.cuoc_hop_id
                FROM cu_tri_vong_bau c JOIN vong_bau v ON v.vong_bau_id = c.vong_bau_id
                JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                JOIN cuoc_hop ch ON ch.cuoc_hop_id = b.cuoc_hop_id
                WHERE c.nguoi_dung_id = :nguoi AND v.trang_thai = 'DANG_MO'
                    AND ch.trang_thai = 'DANG_DIEN_RA'
                    AND c.da_bo_phieu_kin = 0
                    AND NOT EXISTS (SELECT 1 FROM phieu_bau p WHERE p.vong_bau_id = v.vong_bau_id
                        AND p.nguoi_bo_phieu_id = :nguoi)
                    AND EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv WHERE tv.cuoc_hop_id = ch.cuoc_hop_id
                        AND tv.nguoi_dung_id = :nguoi AND tv.trang_thai_tham_du = 'CO_MAT'
                        AND tv.thoi_gian_roi_cuoc_hop IS NULL)
                ORDER BY v.vong_bau_id DESC
                """).param("nguoi", nguoiDungId).query(LuotCanBau.class).list();
    }

    public int taoCuocBau(
            Integer cuocHopId,
            String tieuDe,
            Integer nguoiDungId,
            boolean moDeCu,
            String trangThai,
            Integer gioiHan,
            String kieuDeCu,
            String cheDo,
            KeyHolder khoa) {
        return jdbc
                .sql(
                        "INSERT INTO cuoc_bau (cuoc_hop_id, tieu_de, nguoi_tao_id, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu, kieu_de_cu, che_do_bau_chon) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
                .params(cuocHopId, tieuDe, nguoiDungId, moDeCu, trangThai, gioiHan, kieuDeCu, cheDo)
                .update(khoa, "cuoc_bau_id");
    }

    public int luuCauHinhVong(
            Integer cuocBauId,
            Integer soVong,
            Integer soNguoiDuocChon,
            Integer soLuaChon,
            String kieuLuaChon) {
        return jdbc
                .sql("""
                    INSERT INTO cau_hinh_vong_bau (cuoc_bau_id, so_vong, so_nguoi_duoc_chon, so_lua_chon_moi_phieu, kieu_lua_chon)
                    VALUES (?, ?, ?, ?, ?)
                    """)
                .params(cuocBauId, soVong, soNguoiDuocChon, soLuaChon, kieuLuaChon)
                .update();
    }

    public int themCuTriDeCu(Integer cuocBauId, Integer nguoiDungId) {
        return jdbc
                .sql("INSERT INTO cu_tri_de_cu VALUES (?, ?)")
                .params(cuocBauId, nguoiDungId)
                .update();
    }

    public int dungCacVong(String lyDo, Integer cuocBauId) {
        return jdbc.sql("""
                UPDATE vong_bau SET trang_thai = 'DA_HUY', ly_do_dung = :lyDo
                WHERE cuoc_bau_id = :bau AND trang_thai IN ('NHAP', 'DANG_MO', 'CHO_PHAN_DINH')
                """).param("lyDo", lyDo).param("bau", cuocBauId).update();
    }

    public List<VongDangMo> layVongDangMo(Integer cuocHopId) {
        return jdbc.sql("""
                SELECT v.vong_bau_id, b.tieu_de, v.so_vong
                FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                WHERE v.trang_thai = 'DANG_MO' AND b.cuoc_hop_id = :hop
                ORDER BY v.vong_bau_id
                """).param("hop", cuocHopId).query(VongDangMo.class).list();
    }

    public List<VongDangMo> layVongChoPhanDinh(Integer cuocHopId) {
        return jdbc.sql("""
                SELECT v.vong_bau_id, b.tieu_de, v.so_vong
                FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                WHERE v.trang_thai IN ('CHO_PHAN_DINH', 'NHAP') AND b.cuoc_hop_id = :hop
                ORDER BY v.vong_bau_id
                """).param("hop", cuocHopId).query(VongDangMo.class).list();
    }

    public List<QuyTacKetThucCuocHopProjection.Luot> layVongCanXuLy(Integer cuocHopId) {
        return jdbc
                .sql("""
                SELECT v.vong_bau_id, v.vong_truoc_id, v.cuoc_bau_id,
                       b.tieu_de, v.so_vong, v.trang_thai
                FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                WHERE v.trang_thai IN ('NHAP', 'DANG_MO', 'CHO_PHAN_DINH') AND b.cuoc_hop_id = :hop
                ORDER BY v.vong_bau_id
                """)
                .param("hop", cuocHopId)
                .query(QuyTacKetThucCuocHopProjection.Luot.class)
                .list();
    }
}
