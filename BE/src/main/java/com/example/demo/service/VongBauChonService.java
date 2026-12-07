package com.example.demo.service;

import java.util.List;
import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;
import com.example.demo.service.BauChonService.*;

@Service
@RequiredArgsConstructor
public class VongBauChonService {
    private final JdbcClient jdbc;

    void chotVongGoc(Integer cuocHopId, Vong vongDaChot) {
        Vong vong = vongDaChot;
        while (vong.vongTruocId() != null) {
            Vong truoc = timVong(cuocHopId, vong.vongTruocId());
            if (truoc.soVong() != vong.soVong()) break;

            jdbc.sql("""
                    UPDATE ung_vien_vong_bau goc JOIN ung_vien_vong_bau phu
                      ON phu.vong_bau_id = ? AND phu.ung_vien_id = goc.ung_vien_id
                    SET goc.ket_qua = phu.ket_qua WHERE goc.vong_bau_id = ?
                    """).params(vong.vongBauId(), truoc.vongBauId()).update();
            capNhatTrangThai(truoc.vongBauId(), "DA_CHOT");
            vong = truoc;
        }
        int soVongKe = vong.soVong() + 1;
        var cauHinh = jdbc.sql("""
                SELECT so_nguoi_duoc_chon, so_lua_chon_moi_phieu, kieu_lua_chon FROM cau_hinh_vong_bau
                WHERE cuoc_bau_id = ? AND so_vong = ?
                """).params(vong.cuocBauId(), soVongKe).query((rs, row) -> new CauHinhVong(rs.getInt("so_nguoi_duoc_chon"), rs.getInt("so_lua_chon_moi_phieu"), rs.getString("kieu_lua_chon"))).optional();
        if (cauHinh.isPresent()) {
            var duocChon = ungVien(vong.vongBauId()).stream()
                    .filter(u -> "DUOC_CHON".equals(u.ketQua()))
                    .map(u -> new UngVienVong(u.ungVienId(), u.hoTen())).toList();
            taoVong(vong.cuocBauId(), vong.vongBauId(), soVongKe, cauHinh.get(), duocChon);
        }
    }

    void kiemTraCauHinhVong(List<CauHinhVong> cacVong, int soUngVien) {
        if (cacVong == null || cacVong.isEmpty()) {
            throw loi(HttpStatus.BAD_REQUEST, "Cấu hình ít nhất một vòng bầu");
        }
        int soCoTheChon = soUngVien;
        for (int i = 0; i < cacVong.size(); i++) {
            var vong = cacVong.get(i);
            if (vong == null || vong.soNguoiDuocChon() < 1 || vong.soNguoiDuocChon() > soCoTheChon
                    || (i > 0 && vong.soNguoiDuocChon() == soCoTheChon)
                    || !List.of("EXACT_N", "MAX_N", "FREE").contains(vong.kieuLuaChon())
                    || (!"FREE".equals(vong.kieuLuaChon()) && (vong.soLuaChonMoiPhieu() < 1 || vong.soLuaChonMoiPhieu() > soCoTheChon))) {
                throw loi(HttpStatus.BAD_REQUEST, "Kiểm tra số suất và số lựa chọn ở vòng " + (i + 1));
            }
            soCoTheChon = vong.soNguoiDuocChon();
        }
    }

    void taoVong(Integer cuocBauId, Integer vongTruocId, int soVong, CauHinhVong cauHinh, List<UngVienVong> ungVien) {
        var khoa = new GeneratedKeyHolder();
        jdbc.sql("""
                INSERT INTO vong_bau (cuoc_bau_id, vong_truoc_id, so_vong, so_lua_chon_moi_phieu, so_nguoi_duoc_chon, kieu_lua_chon)
                VALUES (:cuocBauId, :vongTruocId, :soVong, :soLuaChon, :soSuat, :kieu)
                """).param("cuocBauId", cuocBauId).param("vongTruocId", vongTruocId, java.sql.Types.INTEGER)
                .param("soVong", soVong).param("soSuat", cauHinh.soNguoiDuocChon())
                .param("soLuaChon", "FREE".equals(cauHinh.kieuLuaChon()) ? ungVien.size() : cauHinh.soLuaChonMoiPhieu()).param("kieu", cauHinh.kieuLuaChon()).update(khoa, "vong_bau_id");
        int vongId = Objects.requireNonNull(khoa.getKey()).intValue();
        for (UngVienVong nguoi : ungVien) {
            jdbc.sql("INSERT INTO ung_vien_vong_bau (vong_bau_id, ung_vien_id, ho_ten) VALUES (?, ?, ?)")
                    .params(vongId, nguoi.ungVienId(), nguoi.hoTen()).update();
        }
    }

    List<Vong> cacVong(Integer cuocBauId) {
        return jdbc.sql("SELECT * FROM vong_bau WHERE cuoc_bau_id = ? ORDER BY vong_bau_id")
                .param(cuocBauId).query(Vong.class).list();
    }

    Vong timVong(Integer cuocHopId, Integer vongId) {
        return jdbc.sql("""
                SELECT v.* FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                WHERE v.vong_bau_id = ? AND b.cuoc_hop_id = ?
                """).params(vongId, cuocHopId).query(Vong.class).optional()
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy vòng bầu"));
    }

    List<UngVien> ungVien(Integer vongId) {
        return jdbc.sql("""
                SELECT ung_vien_id, ho_ten, so_luot_chon, ket_qua FROM ung_vien_vong_bau
                WHERE vong_bau_id = ? ORDER BY so_luot_chon DESC, ho_ten, ung_vien_id
                """).param(vongId).query(UngVien.class).list();
    }

    void capNhatTrangThai(Integer vongId, String trangThai) {
        jdbc.sql("UPDATE vong_bau SET trang_thai = ? WHERE vong_bau_id = ?").params(trangThai, vongId).update();
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
