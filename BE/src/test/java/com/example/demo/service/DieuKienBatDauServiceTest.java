package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoi;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.ThanhVienCuocHopRepository;

class DieuKienBatDauServiceTest {
    private final LocalDateTime gioHop = LocalDateTime.of(2026, 12, 8, 9, 0);
    private final ThanhVienCuocHopRepository repository = mock(ThanhVienCuocHopRepository.class);
    private final PhanCongXuLyKeHoachService phanCong = mock(PhanCongXuLyKeHoachService.class);
    private final KhachMoiCuocHopRepository khachRepository = mock(KhachMoiCuocHopRepository.class);
    private final com.example.demo.repository.LichSuPheDuyetRepository lichSu = mock(
            com.example.demo.repository.LichSuPheDuyetRepository.class);
    private final DieuKienBatDauService service = new DieuKienBatDauService(
            repository,
            phanCong,
            khachRepository,
            lichSu);
    private final CuocHop hop = new CuocHop();
    private final LichHop lich = new LichHop();
    private final NguoiDung chuTri = nguoi(1);
    private final NguoiDung thuKy = nguoi(2);

    @BeforeEach
    void chuanBi() {
        hop.setCuocHopId(10);
        hop.setTrangThai("DA_DUYET");
        hop.setBuocXuLyHienTai("THU_KY_TO_CHUC");
        hop.setNguoiChuTri(chuTri);
        lich.setLichHopId(20);
        lich.setTrangThai("DA_XAC_NHAN");
        lich.setThoiGianBatDau(gioHop);
        lich.setThoiGianKetThuc(gioHop.plusHours(1));
        lich.setThoiGianXacNhan(gioHop.minusDays(1));
        hop.getDanhSachLichHop().add(lich);
        var yeuCau = new YeuCauPheDuyet();
        yeuCau.setYeuCauPheDuyetId(30);
        yeuCau.setThuKyBanGiao(thuKy);
        when(phanCong.layLanTrinhMoiNhat(10)).thenReturn(yeuCau);
        when(phanCong.laThuKyToChuc(hop, 2)).thenReturn(true);
    }

    @Test
    void diemDanhMoTu30PhutTruocGioHop() {
        assertFalse(service.baoCao(hop, 2, gioHop.minusMinutes(30).minusSeconds(1)).duocDiemDanh());
        assertTrue(service.baoCao(hop, 2, gioHop.minusMinutes(30)).duocDiemDanh());
        assertFalse(service.baoCao(hop, 1, gioHop).duocDiemDanh());
        assertFalse(service.baoCao(hop, 2, gioHop).duocBatDau());
    }

    @Test
    void chuaDiemDanhDieuHanhCanChuTriXacNhanNgoaiLe() {
        var tvChuTri = coMat(chuTri);
        var tvThuKy = coMat(thuKy);
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(tvChuTri), List.of(tvChuTri, tvThuKy));
        var baoCao = service.baoCao(hop, 1, gioHop);
        assertFalse(baoCao.duocBatDau());
        assertTrue(baoCao.canXuLy().isEmpty());
        assertFalse(baoCao.canXacNhan().isEmpty());
        assertTrue(baoCao.duocNgoaiLe());
        assertTrue(service.baoCao(hop, 1, gioHop).duocBatDau());
    }

    @Test
    void lichDangDoiChanDiemDanhVaBatDau() {
        var lichDoi = new LichHop();
        lichDoi.setLaLichDoi(true);
        lichDoi.setTrangThai("DE_XUAT");
        hop.getDanhSachLichHop().add(lichDoi);
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(coMat(chuTri), coMat(thuKy)));
        var baoCao = service.baoCao(hop, 2, gioHop);
        assertFalse(baoCao.duocDiemDanh());
        assertFalse(baoCao.duocBatDau());
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraBatDau(hop, 2, gioHop)).getStatusCode());
    }

    @Test
    void diemDanhTruocLanXacNhanLichMoiKhongConHieuLuc() {
        var tv = coMat(chuTri);
        lich.setThoiGianXacNhan(gioHop.minusMinutes(2));
        assertFalse(DieuKienBatDauService.daCoMat(tv, lich, gioHop));
        tv.setThoiGianDoiChieuDiemDanh(gioHop.minusMinutes(1));
        assertTrue(DieuKienBatDauService.daCoMat(tv, lich, gioHop));
        tv.setTrangThaiThamDu("VANG_MAT");
        assertFalse(DieuKienBatDauService.daCoMat(tv, lich, gioHop));
    }

    @Test
    void thuKyChuaBanGiaoHoacTaiKhoanKhongHoatDongChanBatDau() {
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(coMat(chuTri), coMat(thuKy)));
        when(phanCong.laThuKyToChuc(hop, 2)).thenReturn(false);
        assertFalse(service.baoCao(hop, 1, gioHop).duocBatDau());
        when(phanCong.laThuKyToChuc(hop, 2)).thenReturn(true);
        chuTri.setTrangThai("KHOA");
        assertFalse(service.baoCao(hop, 2, gioHop).duocBatDau());
    }

    @Test
    void diemDanhCuaNguoiDieuHanhCuKhongDuocTinhVaoCuocHopMoi() {
        var tvChuTri = coMat(chuTri);
        var tvThuKy = coMat(thuKy);
        var tvCu = coMat(nguoi(3));
        tvCu.setVaiTroTaiCuocHop("THU_KY_CUOC_HOP");
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(tvChuTri, tvThuKy, tvCu));

        assertDoesNotThrow(() -> service.kiemTraBatDau(hop, 2, gioHop));
        assertEquals("CO_MAT", tvChuTri.getTrangThaiThamDu());
        assertEquals("CO_MAT", tvThuKy.getTrangThaiThamDu());
        assertEquals("CHUA_DIEM_DANH", tvCu.getTrangThaiThamDu());
        assertNull(tvCu.getThoiGianDoiChieuDiemDanh());
    }

    @Test
    void khachThuongVaDuThinhKhongCanTroBatDauNhungKhachBatBuocCoCanhBao() {
        hop.setTyLeThamDuToiThieu(100);
        var khach = new KhachMoiCuocHop();
        var nguoi = new KhachMoi();
        nguoi.setHoTen("Khách ngoài");
        khach.setKhachMoi(nguoi);
        khach.setKhachMoiCuocHopId(1);
        khach.setTrangThaiMoi("TU_CHOI");
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(coMat(chuTri), coMat(thuKy)));
        when(khachRepository.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(10))
                .thenReturn(List.of(khach));
        for (String loai : List.of("THONG_THUONG", "DU_THINH")) {
            khach.setLoaiKhach(loai);
            var bc = service.baoCao(hop, 1, gioHop);
            assertEquals(3, bc.tongMoi());
            assertEquals(2, bc.tongTinhTyLe());
            assertTrue(bc.datTyLe());
        }
        khach.setLoaiKhach("BAT_BUOC");
        var bc = service.baoCao(hop, 1, gioHop);
        assertEquals(3, bc.tongTinhTyLe());
        assertFalse(bc.datTyLe());
        assertFalse(bc.thieuBatBuoc().isEmpty());
        khach.setTrangThaiMoi("DA_HUY");
        assertEquals(2, service.baoCao(hop, 1, gioHop).tongMoi());
    }

    @Test
    void tinhCaKhachNgoaiVaNguoiTuChoiTruLoiMoiHuy() {
        hop.setTyLeThamDuToiThieu(80);
        var tv = coMat(nguoi(3));
        tv.setTrangThaiMoi("TU_CHOI");
        tv.setTrangThaiThamDu("CHUA_DIEM_DANH");
        var huy = coMat(nguoi(4));
        huy.setTrangThaiMoi("DA_HUY");
        var khach = new KhachMoiCuocHop();
        var ndKhach = new KhachMoi();
        ndKhach.setHoTen("Khách ngoài");
        khach.setKhachMoi(ndKhach);
        khach.setKhachMoiCuocHopId(1);
        khach.setLoaiKhach("BAT_BUOC");
        khach.setTrangThaiThamDu("CO_MAT");
        khach.setThoiGianDiemDanh(gioHop.minusMinutes(5));
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(coMat(chuTri), coMat(thuKy), tv, huy));
        when(khachRepository.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(10))
                .thenReturn(List.of(khach));
        var baoCao = service.baoCao(hop, 1, gioHop);
        assertEquals(4, baoCao.tongMoi());
        assertEquals(3, baoCao.coMat());
        assertFalse(baoCao.datTyLe());
        assertTrue(baoCao.duocNgoaiLe());
        assertFalse(service.baoCao(hop, 2, gioHop).duocNgoaiLe());
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraBatDau(hop, 2, gioHop, "Khẩn")).getStatusCode());
        assertEquals(
                HttpStatus.BAD_REQUEST,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraBatDau(hop, 1, gioHop, " ")).getStatusCode());
        service.kiemTraBatDau(hop, 1, gioHop, "Khẩn");
        assertEquals(4, hop.getTongMoiKhiBatDau());
        assertEquals(3, hop.getCoMatKhiBatDau());
        assertEquals(1, hop.getNguoiBatDauId());
        assertEquals("Khẩn", hop.getLyDoBatDauThieu());
    }

    @Test
    void nguoiNamThongTinKhongTinhTyLeVaChoBatDauSomTrong30Phut() {
        hop.setTyLeThamDuToiThieu(100);
        var tv = coMat(nguoi(3));
        tv.setLoaiThamDu("NAM_THONG_TIN");
        tv.setTrangThaiThamDu("CHUA_DIEM_DANH");
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(coMat(chuTri), coMat(thuKy), tv));
        var bc = service.baoCao(hop, 2, gioHop);
        assertEquals(3, bc.tongMoi());
        assertEquals(2, bc.tongTinhTyLe());
        assertTrue(bc.duocBatDau());
        var som = service.baoCao(hop, 2, gioHop.minusMinutes(1));
        assertTrue(som.duocBatDau());
        assertTrue(som.batDauSom());
        assertFalse(service.baoCao(hop, 2, gioHop.minusMinutes(31)).duocBatDau());
        assertFalse(service.baoCao(hop, 2, gioHop.plusHours(1)).duocBatDau());
        assertFalse(service.baoCao(hop, 2, gioHop.plusHours(1)).duocDiemDanh());
    }

    @Test
    void soSanhTyLeKhongLamTron() {
        assertTrue(DieuKienBatDauService.datTyLe(12, 20, 60));
        assertFalse(DieuKienBatDauService.datTyLe(2, 3, 67));
        assertTrue(DieuKienBatDauService.datTyLe(0, 20, 0));
    }

    @Test
    void ghiNhanMoiLanGiamVaKhongKhoaCuocHop() {
        hop.setTrangThai("DANG_DIEN_RA");
        hop.setThoiGianBatDauThucTe(gioHop);
        hop.setTyLeThamDuToiThieu(70);
        hop.setCoMatKhiBatDau(4);
        hop.setTongMoiKhiBatDau(4);
        var tvChuTri = coMat(chuTri);
        var tvThuKy = coMat(thuKy);
        var tv = coMat(nguoi(3));
        tv.setThoiGianDoiChieuDiemDanh(null);
        tv.setThoiGianTuDiemDanh(gioHop);
        var khach = new KhachMoiCuocHop();
        var ndKhach = new KhachMoi();
        ndKhach.setHoTen("Khách ngoài");
        khach.setKhachMoi(ndKhach);
        khach.setKhachMoiCuocHopId(1);
        khach.setLoaiKhach("BAT_BUOC");
        khach.setTrangThaiThamDu("CO_MAT");
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(tvChuTri, tvThuKy, tv));
        when(khachRepository.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(10))
                .thenReturn(List.of(khach));
        var truoc = service.truocThayDoiThamDu(hop, 2);
        assertEquals(4, truoc.coMat());
        tv.setThoiGianRoiCuocHop(gioHop.plusMinutes(5));
        service.ghiNhanGiamTyLe(hop, truoc, 2);
        assertEquals(1, hop.getLichSuGiamTyLeThamDu().size());
        assertTrue(service.baoCao(hop, 2, gioHop).datTyLe());
        truoc = service.truocThayDoiThamDu(hop, 2);
        khach.setTrangThaiThamDu("VANG_MAT");
        service.ghiNhanGiamTyLe(hop, truoc, 2);
        var sau = service.baoCao(hop, 2, gioHop);
        assertFalse(sau.datTyLe());
        assertEquals(2, sau.coMat());
        assertEquals(4, sau.tongMoi());
        assertEquals(2, sau.lichSuGiamTyLe().size());
        assertEquals(3, sau.lichSuGiamTyLe().get(1).getCoMatTruoc());
        assertEquals(2, sau.lichSuGiamTyLe().get(1).getCoMat());
        assertEquals(70, sau.lichSuGiamTyLe().get(0).getNguong());
        assertEquals(70, sau.lichSuGiamTyLe().get(1).getNguong());
        assertNotNull(sau.lichSuGiamTyLe().get(1).getThoiDiem());
        assertEquals(4, hop.getCoMatKhiBatDau());
        assertEquals("DANG_DIEN_RA", hop.getTrangThai());
        service.ghiNhanGiamTyLe(hop, sau, 2);
        assertEquals(2, hop.getLichSuGiamTyLeThamDu().size());
        khach.setTrangThaiThamDu("CO_MAT");
        service.ghiNhanGiamTyLe(hop, sau, 2);
        assertEquals(2, hop.getLichSuGiamTyLeThamDu().size());
        assertTrue(service.baoCao(hop, 2, gioHop).datTyLe());
    }

    @Test
    void nguoiBatBuocVangCanChuTriChapThuanDuNguongBangKhong() {
        var tv = coMat(nguoi(3));
        tv.setLoaiThamDu("BAT_BUOC");
        tv.setTrangThaiMoi("TU_CHOI");
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(coMat(chuTri), coMat(thuKy), tv));
        var bc = service.baoCao(hop, 1, gioHop);
        assertTrue(bc.datTyLe());
        assertFalse(bc.duocBatDau());
        assertTrue(bc.duocNgoaiLe());
        assertEquals(3, bc.thieuBatBuoc().getFirst().id());
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraBatDau(hop, 2, gioHop, "Xin ngoại lệ"))
                        .getStatusCode());
        assertEquals(
                HttpStatus.BAD_REQUEST,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraBatDau(hop, 1, gioHop)).getStatusCode());
        service.kiemTraBatDau(hop, 1, gioHop, "Chủ trì chấp thuận");
        assertEquals("Chủ trì chấp thuận", hop.getLyDoBatDauThieu());
        tv.setTrangThaiMoi("DA_XAC_NHAN");
        assertTrue(service.baoCao(hop, 2, gioHop).duocBatDau());
    }

    @Test
    void khongMoiHoacThuHoiNguoiBatBuocTrongDeXuatGocVanCanXacNhan() {
        var dx = new com.example.demo.entity.DeXuatCuocHop();
        dx
                .setThongTinBoSung(
                        new com.example.demo.entity.ThongTinBoSungDeXuat(
                                null,
                                null,
                                null,
                                null,
                                null,
                                null,
                                null,
                                null,
                                "Người 3",
                                null,
                                null,
                                null));
        dx.ganDinhDanhThanhPhan("BAT_BUOC", List.of(3));
        hop.setDeXuat(dx);
        var c1 = coMat(chuTri);
        var c2 = coMat(thuKy);
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(c1, c2));
        var bc = service.baoCao(hop, 2, gioHop);
        assertFalse(bc.duocBatDau());
        assertEquals("CHUA_MOI", bc.thieuBatBuoc().getFirst().trangThaiMoi());
        var tv = coMat(nguoi(3));
        tv.setTrangThaiMoi("DA_HUY");
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(c1, c2, tv));
        assertEquals(
                "DA_HUY",
                service.baoCao(hop, 2, gioHop).thieuBatBuoc().getFirst().trangThaiMoi());
        tv.setTrangThaiMoi("DA_XAC_NHAN");
        assertTrue(service.baoCao(hop, 2, gioHop).duocBatDau());
    }

    @Test
    void deNghiHuyDangChoKhoaBatDauVaRutDeNghiChoPhepKiemTraLai() {
        var deNghi = new com.example.demo.entity.LichSuPheDuyet();
        deNghi.setHanhDong(QuyTacDeNghiHuyCuocHop.DE_NGHI);
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(coMat(chuTri), coMat(thuKy)));
        when(
                lichSu
                        .findByLichHop_LichHopIdAndYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
                                20,
                                30,
                                "LICH_HOP",
                                QuyTacDeNghiHuyCuocHop.HANH_DONG))
                .thenReturn(List.of(deNghi));
        assertFalse(service.baoCao(hop, 2, gioHop).duocBatDau());
        assertFalse(service.baoCao(hop, 1, gioHop).duocNgoaiLe());
        deNghi.setHanhDong(QuyTacDeNghiHuyCuocHop.RUT);
        assertTrue(service.baoCao(hop, 2, gioHop).duocBatDau());
    }

    @Test
    void trucTiepKhongCoPhongHoacPhongKhongSanSangThiKhongBatDau() {
        hop.setLoaiHinh("TRUC_TIEP");
        when(repository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(10))
                .thenReturn(List.of(coMat(chuTri), coMat(thuKy)));
        assertFalse(service.baoCao(hop, 2, gioHop).duocBatDau());
        var phong = new com.example.demo.entity.PhongHop();
        phong.setTrangThai("SAN_SANG");
        lich.setPhongHop(phong);
        assertTrue(service.baoCao(hop, 2, gioHop).duocBatDau());
        phong.setTrangThai("BAO_TRI");
        assertFalse(service.baoCao(hop, 2, gioHop).duocBatDau());
        org.springframework.test.util.ReflectionTestUtils.setField(service, "cheDoDemo", true);
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraBatDau(hop, 2, gioHop, "Kiểm thử")).getStatusCode());
        phong.setTrangThai("NGUNG_SU_DUNG");
        assertFalse(service.baoCao(hop, 2, gioHop).duocBatDau());
    }

    @Test
    void trangThaiBatDauKhongMauThuanVoiDieuKienKhoa() {
        var bc = service.baoCao(hop, 2, gioHop.minusMinutes(31));
        assertFalse(bc.duocBatDau());
        assertFalse(bc.duocDiemDanh());
        assertTrue(bc.dieuKien().stream().anyMatch(m -> "GIO_HOP".equals(m.ma()) && !m.dat()));
        assertTrue(bc.dieuKien().stream().anyMatch(m -> "THU_KY".equals(m.ma()) && !m.dat()));
    }

    @Test
    void demoChoThuKyBatDauRatSomVaThieuDiemDanhNhungKhongTuDiemDanh() {
        org.springframework.test.util.ReflectionTestUtils.setField(service, "cheDoDemo", true);
        hop.setTyLeThamDuToiThieu(100);
        LocalDateTime som = gioHop.minusHours(2);
        var bc = service.baoCao(hop, 2, som);
        assertTrue(bc.cheDoDemo());
        assertFalse(bc.duocBatDau());
        assertTrue(bc.duocNgoaiLe());
        assertFalse(bc.duocDiemDanh());
        assertTrue(bc.batDauSom());
        assertTrue(bc.canXuLy().isEmpty());
        assertFalse(bc.canXacNhan().isEmpty());
        assertEquals(
                HttpStatus.BAD_REQUEST,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraBatDau(hop, 2, som)).getStatusCode());
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraBatDau(hop, 3, som, "Không được phân công"))
                        .getStatusCode());
        service.kiemTraBatDau(hop, 2, som, "Kiểm thử");
        assertEquals("[DEMO] Kiểm thử", hop.getLyDoBatDauThieu());
        assertEquals(0, hop.getCoMatKhiBatDau());
    }

    @Test
    void demoKhongBoQuaLichHetGioHoSoChuaDuyetHoacDoiLich() {
        org.springframework.test.util.ReflectionTestUtils.setField(service, "cheDoDemo", true);
        assertFalse(service.baoCao(hop, 2, gioHop.plusHours(1)).duocNgoaiLe());
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraBatDau(hop, 2, gioHop.plusHours(1), "Kiểm thử"))
                        .getStatusCode());
        var doi = new LichHop();
        doi.setLaLichDoi(true);
        doi.setTrangThai("DE_XUAT");
        hop.getDanhSachLichHop().add(doi);
        assertFalse(service.baoCao(hop, 2, gioHop.minusHours(2)).duocNgoaiLe());
        hop.getDanhSachLichHop().remove(doi);
        hop.setTrangThai("DANG_CHUAN_BI");
        assertFalse(service.baoCao(hop, 2, gioHop).duocNgoaiLe());
    }

    @Test
    void demoKhongBoQuaDeNghiHuyHoacPhanCongKhongHopLe() {
        org.springframework.test.util.ReflectionTestUtils.setField(service, "cheDoDemo", true);
        var log = new com.example.demo.entity.LichSuPheDuyet();
        log.setHanhDong(QuyTacDeNghiHuyCuocHop.DE_NGHI);
        when(
                lichSu
                        .findByLichHop_LichHopIdAndYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
                                20,
                                30,
                                "LICH_HOP",
                                QuyTacDeNghiHuyCuocHop.HANH_DONG))
                .thenReturn(List.of(log));
        assertFalse(service.baoCao(hop, 2, gioHop).duocNgoaiLe());
        log.setHanhDong(QuyTacDeNghiHuyCuocHop.RUT);
        when(phanCong.laThuKyToChuc(hop, 2)).thenReturn(false);
        assertFalse(service.baoCao(hop, 1, gioHop).duocNgoaiLe());
    }

    private NguoiDung nguoi(int id) {
        var nd = new NguoiDung();
        nd.setNguoiDungId(id);
        nd.setHoTen("Người " + id);
        nd.setTrangThai("HOAT_DONG");
        return nd;
    }

    private ThanhVienCuocHop coMat(NguoiDung nd) {
        var tv = new ThanhVienCuocHop();
        var id = new ThanhVienCuocHopId();
        id.setCuocHopId(10);
        id.setNguoiDungId(nd.getNguoiDungId());
        tv.setId(id);
        tv.setNguoiDung(nd);
        tv.setTrangThaiThamDu("CO_MAT");
        tv.setThoiGianDoiChieuDiemDanh(gioHop.minusMinutes(10));
        return tv;
    }
}
