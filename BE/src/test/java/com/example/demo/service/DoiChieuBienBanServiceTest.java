package com.example.demo.service;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class DoiChieuBienBanServiceTest {
    private static final String NOI_DUNG = "Biểu quyết #7: Kế hoạch\n4/5 người đã bỏ phiếu\n- Đồng ý: 4 phiếu\nPhương án dẫn đầu: Đồng ý";

    private GoiYKetQuaBienBanService.GoiY nguon(boolean batThuong) {
        return new GoiYKetQuaBienBanService.GoiY("BQ-7", "BIEU_QUYET", "Kế hoạch",
                "4/5", "Đồng ý", NOI_DUNG, List.of(), batThuong);
    }

    @Test
    void khopKhiGiuNguyenKhoiNguon() {
        assertTrue(DoiChieuBienBanService.soSanh("Mở đầu\n\n" + NOI_DUNG.replace("\n", "\r\n") + "\n\nKết luận",
                List.of(nguon(false))).duocTrinh());
    }

    @Test
    void chapNhanCauDanVaDienGiaiThemTrongBienBan() {
        String boSung = "Thư ký ghi nhận thêm diễn biến và câu chuyển ý.\n";
        String noiDung = "Mở đầu\n\n" + NOI_DUNG.replace(
                "4/5 người đã bỏ phiếu", boSung + "4/5 người đã bỏ phiếu")
                + "\nCác ý kiến được tổng hợp theo trình tự thảo luận.\n\nKết luận";
        assertTrue(DoiChieuBienBanService.soSanh(noiDung, List.of(nguon(false))).duocTrinh());
    }

    @Test
    void chapNhanCachDienDatKhacNhauChoSoNguoiThamGia() {
        String dienGiai = NOI_DUNG.replace(
                "4/5 người đã bỏ phiếu", "Số người tham gia bỏ phiếu: 4/5 người.");
        assertTrue(DoiChieuBienBanService.soSanh(dienGiai, List.of(nguon(false))).duocTrinh());
    }

    @Test
    void chanKhiSoNguoiThamGiaBiThayDoiDuCauChuKhacNhau() {
        String saiSoLieu = NOI_DUNG.replace(
                "4/5 người đã bỏ phiếu", "Số người tham gia bỏ phiếu: 5/5 người.");
        assertEquals("KHONG_KHOP", trangThai(saiSoLieu, false));
    }

    @Test
    void chapNhanDienGiaiSoPhieuNhungVanKiemTraDungPhuongAn() {
        String coDauCong = NOI_DUNG.replace("- Đồng ý: 4 phiếu", "+ Đồng ý: 4 phiếu");
        assertTrue(DoiChieuBienBanService.soSanh(coDauCong, List.of(nguon(false))).duocTrinh());

        String dienGiai = NOI_DUNG.replace("- Đồng ý: 4 phiếu", "Có 4 phiếu Đồng ý");
        assertTrue(DoiChieuBienBanService.soSanh(dienGiai, List.of(nguon(false))).duocTrinh());

        String saiSoLieu = NOI_DUNG.replace("- Đồng ý: 4 phiếu", "Có 5 phiếu Đồng ý");
        assertEquals("KHONG_KHOP", trangThai(saiSoLieu, false));
    }

    @Test
    void chanThieuSaiTrungVaNguonBatThuong() {
        assertEquals("THIEU", trangThai("Không có kết quả", false));
        assertEquals("KHONG_KHOP", trangThai(NOI_DUNG.replace("4 phiếu", "5 phiếu"), false));
        assertEquals("TRUNG", trangThai(NOI_DUNG + "\n\n" + NOI_DUNG, false));
        assertEquals("NGUON_BAT_THUONG", trangThai(NOI_DUNG, true));
        assertTrue(DoiChieuBienBanService.soSanh("Nội dung", List.of()).duocTrinh());
        assertEquals("KHONG_CO_NGUON", DoiChieuBienBanService.soSanh("Bầu chọn #99: Không thuộc họp",
                List.of()).cacMuc().get(0).trangThai());
    }

    @Test
    void chapNhanMaNguonTroLyVaVanChanTrungSai() {
        String coMa = "[BQ-7] " + NOI_DUNG;
        assertTrue(DoiChieuBienBanService.soSanh(coMa, List.of(nguon(false))).duocTrinh());
        assertEquals("TRUNG", trangThai(coMa + "\n\n" + NOI_DUNG, false));
        assertEquals("KHONG_KHOP", trangThai(coMa.replace("4 phiếu", "5 phiếu"), false));
        assertEquals("THIEU", trangThai("[BQ-8] " + NOI_DUNG, false));
        assertEquals("KHONG_CO_NGUON", DoiChieuBienBanService.soSanh("[BC-99] Bầu chọn #99: Không thuộc họp",
                List.of()).cacMuc().get(0).trangThai());
    }

    private String trangThai(String noiDung, boolean batThuong) {
        var baoCao = DoiChieuBienBanService.soSanh(noiDung, List.of(nguon(batThuong)));
        assertFalse(baoCao.duocTrinh());
        return baoCao.cacMuc().get(0).trangThai();
    }
}
