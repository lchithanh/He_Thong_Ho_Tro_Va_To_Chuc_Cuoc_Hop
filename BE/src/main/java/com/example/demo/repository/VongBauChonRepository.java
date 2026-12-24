package com.example.demo.repository;

import com.example.demo.dto.request.BauChonRequests.CauHinhVong;
import com.example.demo.dto.response.BauChonResponses.UngVien;
import com.example.demo.dto.response.BauChonResponses.Vong;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class VongBauChonRepository {
    private final JdbcClient jdbc;

    public Optional<CauHinhVong> layCauHinh(Integer cuocBauId, Integer soVongKe) {
        return jdbc
                .sql("""
                SELECT so_nguoi_duoc_chon, so_lua_chon_moi_phieu, kieu_lua_chon FROM cau_hinh_vong_bau
                WHERE cuoc_bau_id = ? AND so_vong = ?
                """)
                .params(cuocBauId, soVongKe)
                .query(
                        (rs, row) -> new CauHinhVong(
                                rs.getInt("so_nguoi_duoc_chon"),
                                rs.getInt("so_lua_chon_moi_phieu"),
                                rs.getString("kieu_lua_chon")))
                .optional();
    }

    public Integer demSoVong(Integer cuocBauId) {
        return jdbc
                .sql("SELECT COUNT(*) FROM cau_hinh_vong_bau WHERE cuoc_bau_id=?")
                .param(cuocBauId)
                .query(Integer.class)
                .single();
    }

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

    public List<Vong> layCacVong(Integer cuocBauId) {
        return jdbc
                .sql("SELECT * FROM vong_bau WHERE cuoc_bau_id = ? ORDER BY vong_bau_id")
                .param(cuocBauId)
                .query(Vong.class)
                .list();
    }

    public Optional<Vong> timVong(Integer vongId, Integer cuocHopId) {
        return jdbc.sql("""
                SELECT v.* FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                WHERE v.vong_bau_id = ? AND b.cuoc_hop_id = ?
                """).params(vongId, cuocHopId).query(Vong.class).optional();
    }

    public List<UngVien> ungVien(Integer vongId) {
        return jdbc.sql("""
                SELECT ung_vien_id, ho_ten, so_luot_chon, ket_qua FROM ung_vien_vong_bau
                WHERE vong_bau_id = ? ORDER BY so_luot_chon DESC, ho_ten, ung_vien_id
                """).param(vongId).query(UngVien.class).list();
    }

    public int capNhatTrangThai(String trangThai, Integer vongId) {
        return jdbc
                .sql("UPDATE vong_bau SET trang_thai = ? WHERE vong_bau_id = ?")
                .params(trangThai, vongId)
                .update();
    }
}
