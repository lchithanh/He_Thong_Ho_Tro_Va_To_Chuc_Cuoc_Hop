package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class KhoHoSoService {
    private final ThanhVienCuocHopService thanhVien;
    private final JdbcClient jdbc;

    public record LanTai(String loai, String ten, LocalDateTime luc) {}

    public void ghi(int hop, int nd, String ten, boolean xem) {
        jdbc.sql("""
                INSERT INTO nhat_ky_he_thong(nguoi_dung_id,hanh_dong,doi_tuong,doi_tuong_id,chi_tiet)
                VALUES(?,?,'KHO_HO_SO',?,JSON_OBJECT('ten',?))
                """).params(nd, xem ? "XEM_TRUOC" : "TAI_XUONG", hop, ten).update();
    }

    public List<LanTai> lichSu(int hop, int nd) {
        thanhVien.layPhongHop(hop,nd);
        return jdbc.sql("""
                SELECT hanh_dong, JSON_UNQUOTE(JSON_EXTRACT(chi_tiet,'$.ten')), ngay_tao
                FROM nhat_ky_he_thong
                WHERE doi_tuong='KHO_HO_SO' AND doi_tuong_id=? AND nguoi_dung_id=?
                ORDER BY nhat_ky_id DESC LIMIT 50
                """).params(hop,nd).query((rs,i)->new LanTai(rs.getString(1),rs.getString(2),
                        rs.getTimestamp(3).toLocalDateTime())).list();
    }

}
