package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MoRongKetLuanService {
    private final JdbcClient jdbc;
    private final KetLuanCuocHopService ketLuanService;
    private final QuyenKetLuanService quyen;

    public record PhienBan(Integer phienBanId, String hoTen, String tieuDe, String noiDung, LocalDateTime ngayTao) {}

    @Transactional(readOnly = true)
    public List<PhienBan> lichSu(Integer hop, Integer nd) {
        var kl = ketLuanService.timKetLuanDuocXem(hop, nd);
        quyen.kiemTraQuyenDoiChieu(kl.getCuocHop(), nd);
        return jdbc.sql("""
                SELECT p.phien_ban_id, n.ho_ten, p.tieu_de, p.noi_dung, p.ngay_tao
                FROM phien_ban_ket_luan p JOIN nguoi_dung n ON n.nguoi_dung_id = p.nguoi_sua_id
                WHERE p.ket_luan_id = :id ORDER BY p.phien_ban_id DESC
                """).param("id", kl.getKetLuanId()).query(PhienBan.class).list();
    }
}
