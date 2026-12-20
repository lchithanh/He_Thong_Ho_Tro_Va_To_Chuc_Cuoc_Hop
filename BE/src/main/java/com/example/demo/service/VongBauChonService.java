package com.example.demo.service;

import com.example.demo.dto.response.BauChonResponses.KetQuaCuocBau;
import com.example.demo.dto.response.BauChonResponses.Vong;
import com.example.demo.model.BauChonModel.UngVienVong;
import com.example.demo.dto.request.BauChonRequests.CauHinhVong;
import com.example.demo.dto.response.BauChonResponses.UngVien;

import java.util.List;
import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VongBauChonService {
    private final JdbcClient jdbc;

    void chotVongGoc(Integer cuocHopId, Vong vongDaChot) {
        // Tính người qua vòng từ từng lượt; không ghi đè ket_qua của bất kỳ ứng viên nào.
        var luot = cacVong(vongDaChot.cuocBauId()).stream()
                .filter(v -> v.soVong() == vongDaChot.soVong())
                .map(v -> new QuyTacTongHopBauChon.Luot(v, ungVien(v.vongBauId()))).toList();
        var kq = QuyTacTongHopBauChon.tongHopVong(luot);
        if (!"DA_CHOT".equals(kq.trangThai()))
            throw loi(HttpStatus.CONFLICT, "Chưa thể chốt vòng: " + Objects.toString(kq.loi(), kq.trangThai()));
        for (var l : luot) {
            if ("CHO_PHAN_DINH".equals(l.vong().trangThai())) capNhatTrangThai(l.vong().vongBauId(), "DA_CHOT");
        }
        int soVongKe = kq.soVong() + 1;
        var cauHinh = jdbc.sql("""
                SELECT so_nguoi_duoc_chon, so_lua_chon_moi_phieu, kieu_lua_chon FROM cau_hinh_vong_bau
                WHERE cuoc_bau_id = ? AND so_vong = ?
                """).params(vongDaChot.cuocBauId(), soVongKe).query((rs, row) -> new CauHinhVong(rs.getInt("so_nguoi_duoc_chon"), rs.getInt("so_lua_chon_moi_phieu"), rs.getString("kieu_lua_chon"))).optional();
        if (cauHinh.isPresent()) {
            var duocChon = kq.nguoiDuocChon().stream()
                    .map(u -> new UngVienVong(u.ungVienId(), u.hoTen())).toList();
            kiemTraCauHinhVong(List.of(cauHinh.get()), duocChon.size());
            taoVong(vongDaChot.cuocBauId(), kq.vongGocId(), soVongKe, cauHinh.get(), duocChon);
        }
    }

    KetQuaCuocBau tongHopCuocBau(Integer cuocBauId, List<Vong> vongs) {
        int soVong = jdbc.sql("SELECT COUNT(*) FROM cau_hinh_vong_bau WHERE cuoc_bau_id=?")
                .param(cuocBauId).query(Integer.class).single();
        return QuyTacTongHopBauChon.tongHop(vongs.stream()
                .map(v -> new QuyTacTongHopBauChon.Luot(v, ungVien(v.vongBauId()))).toList(), soVong);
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
