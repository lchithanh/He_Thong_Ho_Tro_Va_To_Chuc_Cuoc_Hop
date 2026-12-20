package com.example.demo.repository;

import com.example.demo.dto.response.MoRongKetLuanResponses.PhienBan;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class MoRongKetLuanRepository {
    private final JdbcClient jdbc;

    public List<PhienBan> layPhienBan(Integer ketLuanId) {
        return jdbc.sql("""
                SELECT p.phien_ban_id, n.ho_ten, p.tieu_de, p.noi_dung, p.ngay_tao
                FROM phien_ban_ket_luan p JOIN nguoi_dung n ON n.nguoi_dung_id = p.nguoi_sua_id
                WHERE p.ket_luan_id = :id ORDER BY p.phien_ban_id DESC
                """).param("id", ketLuanId).query(PhienBan.class).list();
    }
}
