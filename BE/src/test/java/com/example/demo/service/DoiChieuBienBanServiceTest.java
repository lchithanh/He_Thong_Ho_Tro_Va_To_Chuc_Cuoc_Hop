package com.example.demo.service;

import com.example.demo.dto.response.GoiYKetQuaBienBanResponses;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class DoiChieuBienBanServiceTest {
    private static final String NOI_DUNG = "Biểu quyết #7: Kế hoạch\n4/5 người đã bỏ phiếu\n- Đồng ý: 4 phiếu\nPhương án dẫn đầu: Đồng ý";

    private GoiYKetQuaBienBanResponses.GoiY nguon(boolean batThuong) {
        return new GoiYKetQuaBienBanResponses.GoiY(
                "BQ-7",
                "BIEU_QUYET",
                "Kế hoạch",
                "4/5",
                "Đồng ý",
                NOI_DUNG,
                List.of(),
                batThuong);
    }

    @Test
    void khopKhiGiuNguyenKhoiNguon() {
        assertTrue(
                DoiChieuBienBanService
                        .soSanh(
                                "Mở đầu\n\n" + NOI_DUNG.replace("\n", "\r\n") + "\n\nKết luận",
                                List.of(nguon(false)))
                        .duocTrinh());
    }

    @Test
    void chapNhanCauDanVaDienGiaiThemTrongBienBan() {
        String boSung = "Thư ký ghi nhận thêm diễn biến và câu chuyển ý.\n";
        String noiDung = "Mở đầu\n\n" + NOI_DUNG
                .replace(
                        "4/5 người đã bỏ phiếu",
                        boSung + "4/5 người đã bỏ phiếu")
                + "\nCác ý kiến được tổng hợp theo trình tự thảo luận.\n\nKết luận";
        assertTrue(DoiChieuBienBanService.soSanh(noiDung, List.of(nguon(false))).duocTrinh());
    }

    @Test
    void chapNhanCachDienDatKhacNhauChoSoNguoiThamGia() {
        String dienGiai = NOI_DUNG
                .replace(
                        "4/5 người đã bỏ phiếu",
                        "Số người tham gia bỏ phiếu: 4/5 người.");
        assertTrue(DoiChieuBienBanService.soSanh(dienGiai, List.of(nguon(false))).duocTrinh());
    }

    @Test
    void chanKhiSoNguoiThamGiaBiThayDoiDuCauChuKhacNhau() {
        String saiSoLieu = NOI_DUNG
                .replace(
                        "4/5 người đã bỏ phiếu",
                        "Số người tham gia bỏ phiếu: 5/5 người.");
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
        assertEquals(
                "KHONG_CO_NGUON",
                DoiChieuBienBanService
                        .soSanh(
                                "Bầu chọn #99: Không thuộc họp",
                                List.of())
                        .cacMuc()
                        .get(0)
                        .trangThai());
    }

    @Test
    void chapNhanMaNguonTroLyVaVanChanTrungSai() {
        String coMa = "[BQ-7] " + NOI_DUNG;
        assertTrue(DoiChieuBienBanService.soSanh(coMa, List.of(nguon(false))).duocTrinh());
        assertEquals("TRUNG", trangThai(coMa + "\n\n" + NOI_DUNG, false));
        assertEquals("KHONG_KHOP", trangThai(coMa.replace("4 phiếu", "5 phiếu"), false));
        assertEquals("THIEU", trangThai("[BQ-8] " + NOI_DUNG, false));
        assertEquals(
                "KHONG_CO_NGUON",
                DoiChieuBienBanService
                        .soSanh(
                                "[BC-99] Bầu chọn #99: Không thuộc họp",
                                List.of())
                        .cacMuc()
                        .get(0)
                        .trangThai());
    }

    private GoiYKetQuaBienBanResponses.GoiY bau(String noiDung) {
        return new GoiYKetQuaBienBanResponses.GoiY(
                "BC-8",
                "BAU_CHON",
                "Bầu đại diện",
                "3/3",
                "Kết quả",
                noiDung,
                List.of(),
                false);
    }

    @Test
    void khongDuocDoiNhanTrungVongDuSoPhieuGiuNguyen() {
        String goc = "Bầu chọn #8: Bầu đại diện\n3/3 cử tri đã bỏ phiếu\n- A: 2 lượt chọn — được chọn\n- B: 1 lượt chọn\nKết quả cuối đã chốt";
        assertTrue(DoiChieuBienBanService.soSanh(goc, List.of(bau(goc))).duocTrinh());
        String sai = goc
                .replace("A: 2 lượt chọn — được chọn", "A: 2 lượt chọn")
                .replace("B: 1 lượt chọn", "B: 1 lượt chọn — được chọn");
        assertFalse(DoiChieuBienBanService.soSanh(sai, List.of(bau(goc))).duocTrinh());
        assertFalse(
                DoiChieuBienBanService
                        .soSanh(goc.replace(" — được chọn", ""), List.of(bau(goc)))
                        .duocTrinh());
        assertTrue(
                DoiChieuBienBanService
                        .soSanh(
                                goc
                                        .replace(
                                                "A: 2 lượt chọn — được chọn",
                                                "A đạt 2 lượt chọn — được chọn"),
                                List.of(bau(goc)))
                        .duocTrinh());
    }

    @Test
    void dongPhieuVaKetQuaHopNhatPhaiDung() {
        String goc = "Bầu chọn #8: Bầu đại diện\n3/3 cử tri đã bỏ phiếu\n- A: 2 lượt chọn — đồng phiếu\n- B: 2 lượt chọn — đồng phiếu\nKết quả cuối đã chốt\nKết quả chung cuộc: A";
        assertTrue(DoiChieuBienBanService.soSanh(goc, List.of(bau(goc))).duocTrinh());
        assertFalse(
                DoiChieuBienBanService
                        .soSanh(goc.replace("đồng phiếu", "được chọn"), List.of(bau(goc)))
                        .duocTrinh());
        assertFalse(
                DoiChieuBienBanService
                        .soSanh(goc.replace("chung cuộc: A", "chung cuộc: B"), List.of(bau(goc)))
                        .duocTrinh());
    }

    @Test
    void giuDungHinhThucBoPhieu() {
        String goc = NOI_DUNG
                .replace(
                        "4/5 người đã bỏ phiếu",
                        "4/5 người đã bỏ phiếu\nHình thức bỏ phiếu: Bỏ phiếu kín");
        var kq = new GoiYKetQuaBienBanResponses.GoiY(
                "BQ-7",
                "BIEU_QUYET",
                "Kế hoạch",
                "4/5",
                "Đồng ý",
                goc,
                List.of(),
                false);
        assertTrue(DoiChieuBienBanService.soSanh(goc, List.of(kq)).duocTrinh());
        assertFalse(
                DoiChieuBienBanService
                        .soSanh(goc.replace("Bỏ phiếu kín", "Công khai"), List.of(kq))
                        .duocTrinh());
        assertFalse(
                DoiChieuBienBanService
                        .soSanh(goc.replace("Hình thức bỏ phiếu: Bỏ phiếu kín\n", ""), List.of(kq))
                        .duocTrinh());
    }

    @Test
    void khongTheBoLyDoDungHoacTuyenNguoiThang() {
        String goc = "Bầu chọn #8: Bầu đại diện\n0/3 cử tri đã bỏ phiếu\n- A: 0 lượt chọn\nDừng khi chưa hoàn tất; không công bố kết quả vòng\nLý do dừng: Thiếu cử tri";
        assertTrue(DoiChieuBienBanService.soSanh(goc, List.of(bau(goc))).duocTrinh());
        assertFalse(
                DoiChieuBienBanService
                        .soSanh(goc.replace("Thiếu cử tri", "Đã đủ cử tri"), List.of(bau(goc)))
                        .duocTrinh());
        assertFalse(
                DoiChieuBienBanService
                        .soSanh(
                                goc
                                        .replace(
                                                "Dừng khi chưa hoàn tất; không công bố kết quả vòng",
                                                "Kết quả cuối đã chốt"),
                                List.of(bau(goc)))
                        .duocTrinh());
    }

    @Test
    void maThamChieuSaiThemVaoVanBanKhongDuocBoQua() {
        var kq = DoiChieuBienBanService
                .soSanh(
                        NOI_DUNG + "\n\n[BQ-7] Bầu chọn #99: Không thuộc họp",
                        List.of(nguon(false)));
        assertFalse(kq.duocTrinh());
        assertTrue(kq.cacMuc().stream().anyMatch(m -> "MA_NGUON_SAI".equals(m.trangThai())));
    }

    private String trangThai(String noiDung, boolean batThuong) {
        var baoCao = DoiChieuBienBanService.soSanh(noiDung, List.of(nguon(batThuong)));
        assertFalse(baoCao.duocTrinh());
        return baoCao.cacMuc().get(0).trangThai();
    }
}
