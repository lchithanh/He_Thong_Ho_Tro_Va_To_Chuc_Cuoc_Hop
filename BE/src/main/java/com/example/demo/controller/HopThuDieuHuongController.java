package com.example.demo.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.service.NguoiDungHienTaiService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/hop-thu")
@RequiredArgsConstructor
public class HopThuDieuHuongController {
    private static final String LOAI = """
            CASE
                WHEN LEFT(loai_thong_bao, 8) = 'KE_HOACH' OR LEFT(loai_thong_bao, 9) = 'PHE_DUYET'
                    OR LEFT(loai_thong_bao, 8) = 'BIEN_BAN' OR LEFT(loai_thong_bao, 8) = 'KET_LUAN' THEN 'phe-duyet'
                WHEN cuoc_hop_id IS NOT NULL THEN 'cuoc-hop'
                ELSE 'he-thong'
            END
            """;
    private final JdbcClient jdbc;
    private final NguoiDungHienTaiService hienTai;

    public record Muc(
            Integer id,
            Integer cuocHopId,
            Integer nhomId,
            Integer bauLaiYeuCauId,
            String loai,
            String tieuDe,
            String noiDung,
            boolean daDoc,
            LocalDateTime ngayTao) {
    }

    public record SoLuong(long tatCa, long chuaDoc, long cuocHop, long pheDuyet, long heThong) {
    }

    public record Trang(
            List<Muc> danhSach,
            long chuaDoc,
            boolean conTrang,
            long tong,
            int trang,
            SoLuong soLuong) {
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Trang xem(
            @RequestParam(name = "trang", defaultValue = "0") int trang,
            @RequestParam(name = "coTrang", defaultValue = "10") int coTrang,
            @RequestParam(name = "nhomId", required = false) Integer nhomId,
            @RequestParam(name = "loc", defaultValue = "tat-ca") String loc,
            @RequestParam(name = "q", defaultValue = "") String tuKhoa,
            @RequestParam(name = "sapXep", defaultValue = "moi") String sapXep,
            Authentication auth) {
        Integer id = nguoiDungId(auth);
        int gioiHan = switch (coTrang) {
        case 10, 20, 50 -> coTrang;
        default -> 10;
        };
        String uiLoc = switch (loc) {
        case "chua-doc" -> " WHERE da_doc = 0";
        case "cuoc-hop", "phe-duyet", "he-thong" -> " WHERE nhom_loai = :loc";
        default -> "";
        };
        String tim = tuKhoa.strip();
        if (tim.length() > 150)
            tim = tim.substring(0, 150);
        String nguon = """
                FROM thong_bao WHERE nguoi_dung_id = :id
                """ + (nhomId == null ? "" : " AND 1=0")
                + (tim.isBlank() ? "" : " AND INSTR(CONCAT_WS(' ', tieu_de, noi_dung), :tim) > 0");
        String cte = """
                WITH hop_thu AS (
                    SELECT thong_bao_id AS id, cuoc_hop_id, NULL AS nhom_id, NULL AS bau_lai_yeu_cau_id, loai_thong_bao AS loai,
                        tieu_de, noi_dung, da_doc, ngay_tao,
                """ + LOAI + " AS nhom_loai " + nguon + ")";
        var dem = thamSoHopThu(jdbc.sql(cte + """
                SELECT COUNT(*) AS tat_ca, COUNT(CASE WHEN da_doc = 0 THEN 1 END) AS chua_doc,
                    COUNT(CASE WHEN nhom_loai = 'cuoc-hop' THEN 1 END) AS cuoc_hop,
                    COUNT(CASE WHEN nhom_loai = 'phe-duyet' THEN 1 END) AS phe_duyet,
                    COUNT(CASE WHEN nhom_loai = 'he-thong' THEN 1 END) AS he_thong
                FROM hop_thu
                """), id, nhomId, tim).query(SoLuong.class).single();
        long tong = switch (loc) {
        case "chua-doc" -> dem.chuaDoc();
        case "cuoc-hop" -> dem.cuocHop();
        case "phe-duyet" -> dem.pheDuyet();
        case "he-thong" -> dem.heThong();
        default -> dem.tatCa();
        };
        int trangHienTai = (int) Math.min(Math.max(0, trang), Math.max(0, (tong - 1) / gioiHan));
        long boQua = (long) trangHienTai * gioiHan;
        String sap = "cu".equals(sapXep)
                ? " ORDER BY ngay_tao ASC, id ASC"
                : " ORDER BY ngay_tao DESC, id DESC";
        var truyVan = thamSoHopThu(jdbc.sql(cte + """
                SELECT id, cuoc_hop_id, nhom_id, bau_lai_yeu_cau_id, loai, tieu_de, noi_dung, da_doc, ngay_tao
                FROM hop_thu
                """ + uiLoc + sap + " LIMIT :gioiHan OFFSET :boQua"), id, nhomId, tim)
                .param("gioiHan", gioiHan)
                .param("boQua", boQua);
        if (uiLoc.contains(":loc"))
            truyVan.param("loc", loc);
        long chuaDoc = tim.isBlank()
                ? dem.chuaDoc()
                : thamSoHopThu(
                        jdbc
                                .sql(
                                        "SELECT COUNT(*) FROM thong_bao WHERE nguoi_dung_id = :id AND da_doc = 0"
                                                + (nhomId == null ? "" : " AND 1=0")),
                        id,
                        nhomId,
                        "").query(Long.class).single();
        return new Trang(
                truyVan.query(Muc.class).list(),
                chuaDoc,
                boQua + gioiHan < tong,
                tong,
                trangHienTai,
                dem);
    }

    private JdbcClient.StatementSpec thamSoHopThu(
            JdbcClient.StatementSpec lenh,
            Integer id,
            Integer nhomId,
            String tim) {
        lenh.param("id", id);
        if (!tim.isBlank())
            lenh.param("tim", tim);
        return lenh;
    }

    @PutMapping("/{id}/da-doc")
    @Transactional
    public void doc(@PathVariable("id") Integer id, Authentication auth) {
        jdbc.sql("""
                UPDATE thong_bao SET da_doc = 1, thoi_gian_doc = CURRENT_TIMESTAMP
                WHERE nguoi_dung_id = ? AND thong_bao_id = ? AND da_doc = 0
                """).params(nguoiDungId(auth), id).update();
    }

    @PutMapping("/da-doc")
    @Transactional
    public void docTatCa(
            @RequestParam(name = "nhomId", required = false) Integer nhomId,
            Authentication auth) {
        var lenh = jdbc.sql("""
                UPDATE thong_bao SET da_doc = 1, thoi_gian_doc = CURRENT_TIMESTAMP
                WHERE nguoi_dung_id = :id AND da_doc = 0
                """ + (nhomId == null ? "" : " AND 1=0")).param("id", nguoiDungId(auth));
        lenh.update();
    }

    private Integer nguoiDungId(Authentication auth) {
        Integer id = hienTai.layNguoiDungId(auth);
        hienTai.layTaiKhoanHoatDong(id);
        return id;
    }
}
