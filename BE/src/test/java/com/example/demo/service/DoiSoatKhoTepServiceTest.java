package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.repository.TaiLieuCuocHopRepository;

class DoiSoatKhoTepServiceTest {

    private TaiLieuCuocHopRepository taiLieuRepository;
    private DoiSoatKhoTepService service;

    @TempDir
    Path thuMucTam;

    private Path thuMucDeXuat;

    @BeforeEach
    void setUp() throws Exception {
        taiLieuRepository = mock(TaiLieuCuocHopRepository.class);
        service = new DoiSoatKhoTepService(
                taiLieuRepository,
                new QuanLyDuongDanTepService());

        thuMucDeXuat = Files.createDirectories(thuMucTam.resolve("de-xuat"));

        ReflectionTestUtils.setField(service, "thuMucDeXuat", thuMucDeXuat.toString());
        ReflectionTestUtils
                .setField(service, "thuMucKeHoach", thuMucTam.resolve("ke-hoach").toString());
        ReflectionTestUtils
                .setField(service, "thuMucBienBan", thuMucTam.resolve("bien-ban").toString());
        ReflectionTestUtils
                .setField(service, "thuMucKetLuan", thuMucTam.resolve("ket-luan").toString());
        ReflectionTestUtils
                .setField(service, "thuMucNghiQuyet", thuMucTam.resolve("nghi-quyet").toString());
        ReflectionTestUtils
                .setField(
                        service,
                        "thuMucChiaSeKhachNgoai",
                        thuMucTam.resolve("chia-se-khach-ngoai").toString());
        ReflectionTestUtils
                .setField(
                        service,
                        "thuMucTaiLieuTrongCuocHop",
                        thuMucTam.resolve("tai-lieu-trong-cuoc-hop").toString());
    }

    @Test
    void baoCaoNhanDienTepHopLeVaDuongDanTuongDoi() throws Exception {
        Path file = thuMucDeXuat.resolve("van-ban.pdf");
        Files.writeString(file, "pdf-content");

        TaiLieuCuocHop tl = taiLieu("DE_XUAT_CUOC_HOP", "van-ban.pdf", 11L);

        when(taiLieuRepository.findAll(org.mockito.ArgumentMatchers.<Pageable>any()))
                .thenReturn(new PageImpl<>(List.of(tl), PageRequest.of(0, 500), 1));

        var baoCao = service.doiSoat();

        assertEquals(1, baoCao.tongSoBanGhi());
        assertEquals(1, baoCao.hopLe());
        assertEquals(0, baoCao.canKiemTra());
        assertTrue(baoCao.chiDoc());
    }

    @Test
    void baoCaoPhatHienTepBiThieu() {
        TaiLieuCuocHop tl = taiLieu("DE_XUAT_CUOC_HOP", "khong-ton-tai.pdf", 10L);

        when(taiLieuRepository.findAll(org.mockito.ArgumentMatchers.<Pageable>any()))
                .thenReturn(new PageImpl<>(List.of(tl), PageRequest.of(0, 500), 1));

        var baoCao = service.doiSoat();

        assertEquals(1, baoCao.canKiemTra());
        assertEquals(1L, baoCao.thongKeVanDe().get("THIEU_TEP"));
    }

    @Test
    void baoCaoDanhDauLoaiTaiLieuChuaDuocCauHinh() {
        TaiLieuCuocHop tl = taiLieu("LOAI_CHUA_RO", "file.pdf", 10L);

        when(taiLieuRepository.findAll(org.mockito.ArgumentMatchers.<Pageable>any()))
                .thenReturn(new PageImpl<>(List.of(tl), PageRequest.of(0, 500), 1));

        var baoCao = service.doiSoat();

        assertEquals(1, baoCao.canKiemTra());
        assertEquals(1L, baoCao.thongKeVanDe().get("KHONG_RO_NHOM_TEP"));
    }

    @Test
    void baoCaoNhanDienDuocTaiLieuChiaSeKhachNgoai() throws Exception {
        Path root = Files.createDirectories(thuMucTam.resolve("chia-se-khach-ngoai"));
        Files.writeString(root.resolve("khach.pdf"), "guest-file");

        TaiLieuCuocHop tl = taiLieu("CHIA_SE_KHACH_NGOAI", "khach.pdf", 10L);

        when(taiLieuRepository.findAll(org.mockito.ArgumentMatchers.<Pageable>any()))
                .thenReturn(new PageImpl<>(List.of(tl), PageRequest.of(0, 500), 1));

        var baoCao = service.doiSoat();

        assertEquals(1, baoCao.hopLe());
        assertEquals(0, baoCao.canKiemTra());
    }

    @Test
    void baoCaoNhanDienDuocTaiLieuTrongCuocHop() throws Exception {
        Path root = Files.createDirectories(thuMucTam.resolve("tai-lieu-trong-cuoc-hop"));
        Files.writeString(root.resolve("trong-hop.pdf"), "meeting-file");

        TaiLieuCuocHop tl = taiLieu("TAI_LIEU_TRONG_CUOC_HOP", "trong-hop.pdf", 12L);

        when(taiLieuRepository.findAll(org.mockito.ArgumentMatchers.<Pageable>any()))
                .thenReturn(new PageImpl<>(List.of(tl), PageRequest.of(0, 500), 1));

        var baoCao = service.doiSoat();

        assertEquals(1, baoCao.hopLe());
        assertEquals(0, baoCao.canKiemTra());
    }

    @Test
    void baoCaoPhatHienSaiKichThuocMetadata() throws Exception {
        Files.writeString(thuMucDeXuat.resolve("van-ban.pdf"), "actual-content");

        TaiLieuCuocHop tl = taiLieu("DE_XUAT_CUOC_HOP", "van-ban.pdf", 1L);

        when(taiLieuRepository.findAll(org.mockito.ArgumentMatchers.<Pageable>any()))
                .thenReturn(new PageImpl<>(List.of(tl), PageRequest.of(0, 500), 1));

        var baoCao = service.doiSoat();

        assertEquals(1, baoCao.canKiemTra());
        assertEquals(1L, baoCao.thongKeVanDe().get("SAI_KICH_THUOC"));
    }

    @Test
    void baoCaoTuChoiDuongDanVuotKho() {
        TaiLieuCuocHop tl = taiLieu("DE_XUAT_CUOC_HOP", "../tep-ben-ngoai.pdf", 10L);

        when(taiLieuRepository.findAll(org.mockito.ArgumentMatchers.<Pageable>any()))
                .thenReturn(new PageImpl<>(List.of(tl), PageRequest.of(0, 500), 1));

        var baoCao = service.doiSoat();

        assertEquals(1, baoCao.canKiemTra());
        assertEquals(1L, baoCao.thongKeVanDe().get("DUONG_DAN_KHONG_HOP_LE"));
    }

    @Test
    void baoCaoChapNhanTaiLieuDauVaoChiCoNoiDungVanBan() {
        TaiLieuCuocHop tl = taiLieu("TAI_LIEU_DAU_VAO", null, null);
        tl.setNoiDungVanBan("Ghi chú tổng kết cuộc họp.");

        when(taiLieuRepository.findAll(org.mockito.ArgumentMatchers.<Pageable>any()))
                .thenReturn(new PageImpl<>(List.of(tl), PageRequest.of(0, 500), 1));

        var baoCao = service.doiSoat();

        assertEquals(1, baoCao.tongSoBanGhi());
        assertEquals(1, baoCao.hopLe());
        assertEquals(0, baoCao.canKiemTra());
    }

    @Test
    void baoCaoPhatHienTaiLieuDauVaoKhongCoTepVaNoiDung() {
        TaiLieuCuocHop tl = taiLieu("TAI_LIEU_DAU_VAO", null, null);
        tl.setNoiDungVanBan("   ");

        when(taiLieuRepository.findAll(org.mockito.ArgumentMatchers.<Pageable>any()))
                .thenReturn(new PageImpl<>(List.of(tl), PageRequest.of(0, 500), 1));

        var baoCao = service.doiSoat();

        assertEquals(1, baoCao.canKiemTra());
        assertEquals(1L, baoCao.thongKeVanDe().get("THIEU_NOI_DUNG"));
    }

    private TaiLieuCuocHop taiLieu(String loai, String duongDan, Long kichThuoc) {
        CuocHop hop = new CuocHop();
        hop.setCuocHopId(111);

        TaiLieuCuocHop tl = new TaiLieuCuocHop();
        tl.setTaiLieuId(1004);
        tl.setCuocHop(hop);
        tl.setLoaiTaiLieu(loai);
        tl.setTenTaiLieu("Van ban");
        tl.setTenFileGoc("van-ban.pdf");
        tl.setDuongDanFile(duongDan);
        tl.setDungLuongByte(kichThuoc);

        return tl;
    }
}
