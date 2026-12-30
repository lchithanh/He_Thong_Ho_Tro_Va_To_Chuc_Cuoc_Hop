package com.example.demo.service;

import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses;
import com.example.demo.dto.request.VanBanSauPhatHanhRequests;
import com.example.demo.dto.response.VanBanSauPhatHanhResponses;

import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class VanBanSauPhatHanhServiceTest {
    @Test
    void giuBanGocVaLichSuThuHoiThayThe() {
        var hopRepo = mock(CuocHopRepository.class);
        var bbRepo = mock(BienBanCuocHopRepository.class);
        var nguoiService = mock(NguoiDungHienTaiService.class);
        var realtime = mock(CapNhatHoSoRealtime.class);
        var thongBao = mock(ThongBaoService.class);
        var goiY = mock(GoiYKetQuaBienBanService.class);
        var phanCong = mock(PhanCongXuLyKeHoachService.class);
        var klRepo = mock(KetLuanCuocHopRepository.class);
        var tepService = mock(TepDieuChinhVanBanService.class);
        var service = new VanBanSauPhatHanhService(
                hopRepo,
                bbRepo,
                klRepo,
                nguoiService,
                thongBao,
                realtime,
                mock(DoiChieuKetLuanService.class),
                goiY,
                phanCong,
                tepService, mock(KhachMoiCuocHopRepository.class), mock(QuyenPhanPhoiService.class));
        var hop = new CuocHop();
        hop.setCuocHopId(1);
        var chuTri = new NguoiDung();
        chuTri.setNguoiDungId(2);
        chuTri.setHoTen("Chủ trì");
        hop.setNguoiChuTri(chuTri);
        var bb = new BienBanCuocHop();
        bb.setCuocHop(hop);
        bb.setTrangThai("DA_PHAT_HANH");
        bb.setTieuDe("Gốc");
        bb.setNoiDungChinhThuc("Nội dung gốc");
        bb.setNgayPhatHanh(LocalDateTime.of(2026, 12, 7, 9, 0));
        when(hopRepo.findByIdForUpdate(1)).thenReturn(Optional.of(hop));
        when(hopRepo.findById(1)).thenReturn(Optional.of(hop));
        when(bbRepo.findByCuocHop_CuocHopId(1)).thenReturn(Optional.of(bb));
        when(nguoiService.layTaiKhoanHoatDong(2)).thenReturn(chuTri);
        when(realtime.nguoiQuanLyVanBan(hop)).thenReturn(new NguoiDung[0]);
        when(goiY.tongHopKetQua(1)).thenReturn(List.of());

        var yeuCau = new VanBanSauPhatHanhRequests.YeuCau(
                "DINH_CHINH",
                "Sửa lỗi",
                "Mới",
                "Nội dung mới",
                1);
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.xuLy(1, "bien-ban", 3, yeuCau)).getStatusCode());
        var thuKy = new NguoiDung();
        thuKy.setNguoiDungId(3);
        thuKy.setHoTen("Thư ký");
        when(nguoiService.layTaiKhoanHoatDong(3)).thenReturn(thuKy);
        var deNghi = new VanBanSauPhatHanhRequests.DeNghi("DINH_CHINH", "Kiểm tra tên", 1);
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.deNghi(1, "bien-ban", 3, deNghi)).getStatusCode());
        when(phanCong.laThuKyDuocBanGiaoHoSo(hop, 3)).thenReturn(true);
        assertEquals(new VanBanSauPhatHanhResponses.Quyen(true, false), service.quyen(1, 2));
        assertEquals(new VanBanSauPhatHanhResponses.Quyen(false, true), service.quyen(1, 3));
        assertEquals(new VanBanSauPhatHanhResponses.Quyen(false, false), service.quyen(1, 4));
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.danhSachDeNghi(1, "bien-ban", 3)).getStatusCode());
        var thongBaoDeNghi = new ThongBaoService.DeNghiVanBan(
                30,
                "Đề nghị đính chính biên bản",
                "Kiểm tra tên",
                null,
                false);
        when(thongBao.deNghiVanBan(1, 2, "BIEN_BAN_DE_NGHI_DIEU_CHINH"))
                .thenReturn(List.of(thongBaoDeNghi));
        assertEquals(List.of(thongBaoDeNghi), service.danhSachDeNghi(1, "bien-ban", 2));
        assertEquals(
                HttpStatus.BAD_REQUEST,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.danhSachDeNghi(1, "khac", 2)).getStatusCode());
        service.deNghi(1, "bien-ban", 3, deNghi);
        assertNull(bb.getLichSuSauPhatHanh());
        verify(thongBao)
                .gui(
                        eq(hop),
                        eq(3),
                        eq("BIEN_BAN_DE_NGHI_DIEU_CHINH"),
                        anyString(),
                        contains("Kiểm tra tên"),
                        eq(chuTri));
        var kl = new KetLuanCuocHop();
        kl.setTrangThai("DA_PHAT_HANH");
        kl.setTieuDe("Kết luận gốc");
        kl.setNoiDung("Nội dung kết luận");
        when(klRepo.findByCuocHop_CuocHopId(1)).thenReturn(Optional.of(kl));
        service.deNghi(1, "ket-luan", 3, deNghi);
        assertNull(kl.getLichSuSauPhatHanh());
        verify(thongBao)
                .gui(
                        eq(hop),
                        eq(3),
                        eq("KET_LUAN_DE_NGHI_DIEU_CHINH"),
                        anyString(),
                        contains("Kết luận gốc"),
                        eq(chuTri));

        var moi = service.xuLy(1, "bien-ban", 2, yeuCau);
        assertEquals(2, moi.phienBan());
        assertEquals("Nội dung mới", moi.noiDung());
        assertEquals("Nội dung gốc", moi.lichSu().getFirst().noiDung());
        assertEquals("Nội dung gốc", bb.getNoiDungChinhThuc());
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.xuLy(1, "bien-ban", 2, yeuCau)).getStatusCode());

        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.deNghi(1, "bien-ban", 3, deNghi)).getStatusCode());
        var file = new MockMultipartFile("tep", "thu-hoi.pdf", "application/pdf", new byte[] { 1 });
        var meta = new LichSuVanBanPhatHanh.Tep(18, "thu-hoi.pdf", "hash");
        when(tepService.luu(hop, chuTri, "bien-ban", file)).thenReturn(meta);
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service
                                .xuLy(
                                        1,
                                        "bien-ban",
                                        2,
                                        new VanBanSauPhatHanhRequests.YeuCau(
                                                "THU_HOI",
                                                "Sai phiên bản",
                                                null,
                                                null,
                                                1),
                                        file))
                        .getStatusCode());
        verifyNoInteractions(tepService);
        var thuHoi = service
                .xuLy(
                        1,
                        "bien-ban",
                        2,
                        new VanBanSauPhatHanhRequests.YeuCau(
                                "THU_HOI",
                                "Sai văn bản",
                                null,
                                null,
                                2),
                        file);
        assertEquals(meta, thuHoi.lichSu().getLast().tep());
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.taiTep(1, "bien-ban", 4, 3)).getStatusCode());
        when(hopRepo.coQuyenDocVanBanDaPhatHanh(eq(1), eq(3), any(), any())).thenReturn(true);
        var bytes = new LuuTaiLieuCuocHopResponses.TepTaiLieu("thu-hoi.pdf", new byte[] { 1 });
        when(tepService.tai(1, "bien-ban", meta)).thenReturn(bytes);
        assertEquals(bytes, service.taiTep(1, "bien-ban", 3, 3));
        assertEquals(
                HttpStatus.NOT_FOUND,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.taiTep(1, "bien-ban", 3, 2)).getStatusCode());
        assertEquals("DA_THU_HOI", thuHoi.trangThai());
        assertNull(thuHoi.noiDung());
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service
                                .xuLy(
                                        1,
                                        "bien-ban",
                                        2,
                                        new VanBanSauPhatHanhRequests.YeuCau(
                                                "DINH_CHINH",
                                                "Sửa",
                                                "Tên",
                                                "Nội dung",
                                                3)))
                        .getStatusCode());
        var thayThe = service
                .xuLy(
                        1,
                        "bien-ban",
                        2,
                        new VanBanSauPhatHanhRequests.YeuCau(
                                "THAY_THE",
                                "Phát hành lại",
                                "Bản thay thế",
                                "Nội dung thay thế",
                                3));
        assertEquals("HIEN_HANH", thayThe.trangThai());
        assertEquals(4, thayThe.lichSu().size());
        assertEquals(meta, thayThe.lichSu().get(2).tep());
        assertNull(thayThe.lichSu().getLast().tep());
        assertEquals("Nội dung gốc", bb.getNoiDungChinhThuc());
    }
}
