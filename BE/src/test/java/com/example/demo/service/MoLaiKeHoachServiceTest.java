package com.example.demo.service;

import java.util.List;
import java.util.Optional;
import com.example.demo.entity.*;
import com.example.demo.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class MoLaiKeHoachServiceTest {
    private final LichSuPheDuyetRepository repo = mock(LichSuPheDuyetRepository.class);
    private final HoSoPheDuyetKeHoachService hoSo = mock(HoSoPheDuyetKeHoachService.class);
    private final PhanCongXuLyKeHoachService phanCong = mock(PhanCongXuLyKeHoachService.class);
    private final PhanQuyenPheDuyetService quyen = mock(PhanQuyenPheDuyetService.class);
    private final NguoiDungHienTaiService nguoiDung = mock(NguoiDungHienTaiService.class);
    private final LichSuPheDuyetService lichSu = mock(LichSuPheDuyetService.class);
    private final ThongBaoService thongBao = mock(ThongBaoService.class);
    private final MoLaiKeHoachService service = new MoLaiKeHoachService(
            null,
            null,
            repo,
            hoSo,
            phanCong,
            null,
            quyen,
            nguoiDung,
            lichSu,
            thongBao);
    private final CuocHop ch = new CuocHop();
    private final YeuCauPheDuyet yc = new YeuCauPheDuyet();
    private final LichHop lich = new LichHop();
    private final NguoiDung thuKy = nguoi(10), lanhDao = nguoi(20);
    private final LichSuPheDuyet tuChoi = new LichSuPheDuyet(), deNghi = new LichSuPheDuyet();

    private static NguoiDung nguoi(int id) {
        NguoiDung nd = new NguoiDung();
        nd.setNguoiDungId(id);
        nd.setTrangThai("HOAT_DONG");
        return nd;
    }

    @BeforeEach
    void setup() {
        ch.setCuocHopId(1);
        ch.setTrangThai("TU_CHOI");
        ch.setBuocXuLyHienTai("KET_THUC");
        ch.setTieuDe("Kế hoạch");
        yc.setCuocHop(ch);
        yc.setYeuCauPheDuyetId(2);
        yc.setTrangThai(YeuCauPheDuyet.TrangThai.TU_CHOI);
        yc.setNguoiDuyet(lanhDao);
        lich.setTrangThai("TU_CHOI");
        yc.setLichHop(lich);
        tuChoi.setNguoiPheDuyet(lanhDao);
        deNghi.setNguoiPheDuyet(thuKy);
        deNghi.setLichSuPheDuyetId(5);
        deNghi.setHanhDong(QuyTacMoLaiKeHoach.DE_NGHI);
        when(hoSo.timVaKhoaCuocHop(1)).thenReturn(ch);
        when(phanCong.layLanTrinhMoiNhat(1)).thenReturn(yc);
        when(phanCong.laThuKyBanDau(1, 10)).thenReturn(true);
        when(
                repo
                        .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
                                2,
                                "KE_HOACH",
                                "TU_CHOI"))
                .thenReturn(Optional.of(tuChoi));
    }

    private void dangCho() {
        when(
                repo
                        .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
                                2,
                                "KE_HOACH",
                                QuyTacMoLaiKeHoach.DE_NGHI))
                .thenReturn(Optional.of(deNghi));
        when(
                repo
                        .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
                                2,
                                "KE_HOACH",
                                List
                                        .of(
                                                QuyTacMoLaiKeHoach.DE_NGHI,
                                                QuyTacMoLaiKeHoach.DONG_Y,
                                                QuyTacMoLaiKeHoach.TU_CHOI)))
                .thenReturn(Optional.of(deNghi));
    }

    @Test
    void guiDeNghiKhongTuMoLai() {
        service.deNghi(1, 2, 10, "Bổ sung tài liệu");
        assertEquals("TU_CHOI", ch.getTrangThai());
        verify(lichSu)
                .ghiNhan(
                        1,
                        null,
                        null,
                        10,
                        "KE_HOACH",
                        QuyTacMoLaiKeHoach.DE_NGHI,
                        "Bổ sung tài liệu",
                        yc);
    }

    @Test
    void khongChoGuiTrung() {
        dangCho();
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.deNghi(1, 2, 10, "Gửi lại")).getStatusCode());
        verifyNoInteractions(lichSu, thongBao);
    }

    @Test
    void thuKyKhongDuocTuDuyetVaKhongDuocDuyetSaiDeNghi() {
        dangCho();
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.xuLy(1, 2, 5, 10, true, "Đồng ý")).getStatusCode());
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.xuLy(1, 2, 6, 20, true, "Đồng ý")).getStatusCode());
        verifyNoInteractions(lichSu, thongBao);
    }

    @Test
    void dongYChiMoHoSoKhongDoiLichVaQuyetDinhCu() {
        dangCho();
        service.xuLy(1, 2, 5, 20, true, "Đồng ý chỉnh sửa");
        assertEquals("DANG_CHUAN_BI", ch.getTrangThai());
        assertEquals("LAP_KE_HOACH", ch.getBuocXuLyHienTai());
        assertEquals(YeuCauPheDuyet.TrangThai.TU_CHOI, yc.getTrangThai());
        assertEquals("TU_CHOI", lich.getTrangThai());
        verify(lichSu)
                .ghiNhan(
                        1,
                        null,
                        null,
                        20,
                        "KE_HOACH",
                        QuyTacMoLaiKeHoach.DONG_Y,
                        "Đồng ý chỉnh sửa",
                        yc);
    }

    @Test
    void khongDongYThiVanDongHoSo() {
        dangCho();
        service.xuLy(1, 2, 5, 20, false, "Không cần tổ chức");
        assertEquals("TU_CHOI", ch.getTrangThai());
        verify(lichSu)
                .ghiNhan(
                        1,
                        null,
                        null,
                        20,
                        "KE_HOACH",
                        QuyTacMoLaiKeHoach.TU_CHOI,
                        "Không cần tổ chức",
                        yc);
    }
}
