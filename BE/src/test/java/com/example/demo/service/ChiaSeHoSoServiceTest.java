package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.CuocHopDangDienRaResponse;
import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.HoSoPhongHopResponses.VanBan;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

class ChiaSeHoSoServiceTest {
    private final ThanhVienCuocHopService phongHopService = mock(ThanhVienCuocHopService.class);
    private final HoSoPhongHopService hoSoService = mock(HoSoPhongHopService.class);
    private final CuocHopRepository cuocHopRepo = mock(CuocHopRepository.class);
    private final ThanhVienCuocHopRepository thanhVienRepo = mock(ThanhVienCuocHopRepository.class);
    private final ThongBaoService thongBao = mock(ThongBaoService.class);
    private final ChiaSeHoSoService chiaSe = new ChiaSeHoSoService(
            phongHopService, hoSoService, cuocHopRepo, thanhVienRepo, thongBao);

    private final CuocHopDangDienRaResponse phongHop = mock(CuocHopDangDienRaResponse.class);

    @Test
    void thanhVienThuongKhongDuocGui() {
        when(phongHopService.layPhongHop(12, 1)).thenReturn(phongHop);

        ResponseStatusException loi = assertThrows(
                ResponseStatusException.class, () -> chiaSe.gui(12, 1));

        assertEquals(403, loi.getStatusCode().value());
        verifyNoInteractions(thongBao);
    }

    @Test
    void thuKyKhongDuocGuiKhiThieuVanBan() {
        when(phongHopService.layPhongHop(12, 1)).thenReturn(phongHop);
        when(phongHop.laThuKyToChuc()).thenReturn(true);
        when(phongHop.trangThai()).thenReturn("DA_KET_THUC");
        HoSo hoSoTrong = new HoSo("", List.of(), List.of(), List.of(), null, null, false);
        when(hoSoService.xem(12, 1)).thenReturn(hoSoTrong);

        ResponseStatusException loi = assertThrows(
                ResponseStatusException.class, () -> chiaSe.gui(12, 1));

        assertEquals(409, loi.getStatusCode().value());
        verifyNoInteractions(thongBao);
    }

    @Test
    void chiGuiChoThanhVienConQuyenVaDangHoatDong() {
        // 1. Chủ trì gửi hồ sơ đã có đủ biên bản và kết luận.
        CuocHop cuocHop = new CuocHop();
        cuocHop.setCuocHopId(12);
        when(cuocHopRepo.findById(12)).thenReturn(Optional.of(cuocHop));
        when(phongHopService.layPhongHop(12, 1)).thenReturn(phongHop);
        when(phongHop.laChuTri()).thenReturn(true);
        when(phongHop.trangThai()).thenReturn("DA_KET_THUC");

        VanBan bienBan = taoVanBan("Biên bản");
        VanBan ketLuan = taoVanBan("Kết luận");
        HoSo duLieu = new HoSo("", List.of(), List.of(), List.of(), bienBan, ketLuan, false);
        when(hoSoService.xem(12, 1)).thenReturn(duLieu);

        ThanhVienCuocHop nguoiGui = taoThanhVien(1, "DA_XAC_NHAN", "HOAT_DONG");
        ThanhVienCuocHop nguoiNhan = taoThanhVien(2, "DA_XAC_NHAN", "HOAT_DONG");
        ThanhVienCuocHop daHuy = taoThanhVien(3, "DA_HUY", "HOAT_DONG");
        ThanhVienCuocHop tuChoi = taoThanhVien(4, "TU_CHOI", "HOAT_DONG");
        ThanhVienCuocHop biKhoa = taoThanhVien(5, "CHO_PHAN_HOI", "KHOA");

        List<ThanhVienCuocHop> danhSach = List.of(nguoiGui, nguoiNhan, daHuy, tuChoi, biKhoa);
        when(thanhVienRepo.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(12)).thenReturn(danhSach);

        when(phongHopService.duocXemCaHai(cuocHop, 2)).thenReturn(true);
        // 2. Gửi hồ sơ cuộc họp 12 bằng tài khoản 1.
        int soNguoiNhan = chiaSe.gui(12, 1);

        // 3. Chỉ tài khoản 2 được nhận thông báo.
        assertEquals(1, soNguoiNhan);
        verify(thongBao).gui(eq(cuocHop), eq(1), eq("HO_SO_SAU_HOP"),
                anyString(), anyString(), eq(nguoiNhan.getNguoiDung()));
    }

    private ThanhVienCuocHop taoThanhVien(int id, String trangThaiMoi, String trangThaiTaiKhoan) {
        NguoiDung nguoiDung = new NguoiDung();
        nguoiDung.setNguoiDungId(id);
        nguoiDung.setTrangThai(trangThaiTaiKhoan);

        ThanhVienCuocHop thanhVien = new ThanhVienCuocHop();
        thanhVien.setNguoiDung(nguoiDung);
        thanhVien.setTrangThaiMoi(trangThaiMoi);
        return thanhVien;
    }

    private VanBan taoVanBan(String ten) {
        var hieuLuc = new LichSuVanBanPhatHanh.HieuLuc(ten, "Nội dung", "HIEN_HANH", 1, List.of());
        return new VanBan(ten, "Nội dung", "DA_PHAT_HANH", true, List.of(), hieuLuc);
    }
}
