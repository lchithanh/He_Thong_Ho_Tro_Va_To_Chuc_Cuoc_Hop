package com.example.demo.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class BauChonRepository {
    private final JdbcClient jdbc;

    public int ghiDeCu(Integer ungVienId, Integer nguoiId) {
        return jdbc
                .sql("INSERT INTO de_cu_ung_vien (ung_vien_id,nguoi_de_cu_id) VALUES (?,?)")
                .params(ungVienId, nguoiId)
                .update();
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
}
