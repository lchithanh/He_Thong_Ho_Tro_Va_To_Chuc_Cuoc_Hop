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
    private static final int CO_TRANG = 15;
    private final JdbcClient jdbc;
    private final NguoiDungHienTaiService hienTai;

    public record Muc(Integer id, Integer cuocHopId, Integer nhomId, Integer bauLaiYeuCauId,
            String loai, String tieuDe, String noiDung, boolean daDoc, LocalDateTime ngayTao) {}
    public record Trang(List<Muc> danhSach, long chuaDoc, boolean conTrang) {}

    @GetMapping
    @Transactional(readOnly = true)
    public Trang xem(@RequestParam(defaultValue = "0") int trang,
            @RequestParam(required = false) Integer nhomId, Authentication auth) {
        Integer id = nguoiDungId(auth);
        String loc = " WHERE nguoi_dung_id = :id" + (nhomId == null ? "" : " AND nhom_id = :nhom");
        var truyVan = jdbc.sql("""
                SELECT thong_bao_id AS id, cuoc_hop_id, nhom_id, bau_lai_yeu_cau_id, loai_thong_bao AS loai,
                    tieu_de, noi_dung, da_doc, ngay_tao FROM thong_bao
                """ + loc + " ORDER BY thong_bao_id DESC LIMIT :gioiHan OFFSET :boQua")
                .param("id", id).param("gioiHan", CO_TRANG + 1).param("boQua", (long) Math.max(0, trang) * CO_TRANG);
        var dem = jdbc.sql("SELECT COUNT(*) FROM thong_bao" + loc + " AND da_doc = 0").param("id", id);
        if (nhomId != null) {
            truyVan.param("nhom", nhomId);
            dem.param("nhom", nhomId);
        }
        var ds = truyVan.query(Muc.class).list();
        return new Trang(ds.stream().limit(CO_TRANG).toList(), dem.query(Long.class).single(), ds.size() > CO_TRANG);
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
    public void docTatCa(@RequestParam(required = false) Integer nhomId, Authentication auth) {
        var lenh = jdbc.sql("""
                UPDATE thong_bao SET da_doc = 1, thoi_gian_doc = CURRENT_TIMESTAMP
                WHERE nguoi_dung_id = :id AND da_doc = 0
                """ + (nhomId == null ? "" : " AND nhom_id = :nhom")).param("id", nguoiDungId(auth));
        if (nhomId != null) lenh.param("nhom", nhomId);
        lenh.update();
    }

    private Integer nguoiDungId(Authentication auth) {
        Integer id = hienTai.layNguoiDungId(auth);
        hienTai.layTaiKhoanHoatDong(id);
        return id;
    }
}
