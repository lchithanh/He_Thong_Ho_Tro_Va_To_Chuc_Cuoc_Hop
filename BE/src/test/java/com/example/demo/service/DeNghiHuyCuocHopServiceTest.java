package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.entity.*;
import com.example.demo.repository.*;

class DeNghiHuyCuocHopServiceTest {
    final CuocHopRepository hops = mock(CuocHopRepository.class);
    final LichSuPheDuyetRepository logs = mock(LichSuPheDuyetRepository.class);
    final LichSuPheDuyetService lichSu = mock(LichSuPheDuyetService.class);
    final PhanCongXuLyKeHoachService phanCong = mock(PhanCongXuLyKeHoachService.class);
    final QuyTrinhKeHoachService quyTrinh = mock(QuyTrinhKeHoachService.class);
    final ThongBaoService thongBao = mock(ThongBaoService.class);
    final CuocHop hop = new CuocHop();
    final LichHop lich = new LichHop();
    final YeuCauPheDuyet yc = new YeuCauPheDuyet();
    final NguoiDung thuKy = nguoi(2), duyet = nguoi(1);
    final HuyCuocHopService service = new HuyCuocHopService(
            hops,
            mock(LichHopRepository.class),
            mock(YeuCauPheDuyetRepository.class),
            logs,
            lichSu,
            mock(NguoiDungHienTaiService.class),
            quyTrinh,
            phanCong,
            mock(CapNhatHoSoRealtime.class),
            mock(ThongBaoEmailCuocHop.class),
            thongBao);

    @BeforeEach
    void chuanBi() {
        hop.setCuocHopId(10);
        hop.setTrangThai("DA_DUYET");
        hop.setBuocXuLyHienTai("THU_KY_TO_CHUC");
        hop.setNguoiChuTri(duyet);
        hop.setNguoiDeXuat(duyet);
        hop.setTieuDe("Họp");
        lich.setLichHopId(20);
        lich.setTrangThai("DA_XAC_NHAN");
        hop.getDanhSachLichHop().add(lich);
        yc.setYeuCauPheDuyetId(30);
        yc.setTrangThai(YeuCauPheDuyet.TrangThai.DA_DUYET);
        yc.setNguoiDuyet(duyet);
        when(hops.findById(10)).thenReturn(Optional.of(hop));
        when(hops.findByIdForUpdate(10)).thenReturn(Optional.of(hop));
        when(phanCong.layLanTrinhMoiNhat(10)).thenReturn(yc);
        when(phanCong.layLanDuyetCoLichDaXacNhan(10)).thenReturn(yc);
        when(phanCong.laThuKyToChuc(hop, 2)).thenReturn(true);
        when(quyTrinh.coQuyenXuLyQuyetDinh(yc, 1)).thenReturn(true);
    }

    @Test
    void guiDeNghiKhongTuHuyVaChanGuiTrung() {
        var log = deNghi();
        when(
                logs
                        .findByLichHop_LichHopIdAndYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
                                20,
                                30,
                                "LICH_HOP",
                                QuyTacDeNghiHuyCuocHop.HANH_DONG))
                .thenReturn(List.of(), List.of(log));
        assertEquals("CHO_XU_LY", service.deNghiHuy(10, 2, 20, "Thiếu người").trangThai());
        assertEquals("DA_DUYET", hop.getTrangThai());
        verify(lichSu)
                .ghiNhan(
                        10,
                        20,
                        null,
                        2,
                        "LICH_HOP",
                        QuyTacDeNghiHuyCuocHop.DE_NGHI,
                        "Thiếu người",
                        yc);
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.deNghiHuy(10, 2, 20, "Gửi trùng")).getStatusCode());
    }

    @Test
    void thuKyKhongTuDuyetVaKhongXuLyYeuCauCu() {
        var log = deNghi();
        when(
                logs
                        .findByLichHop_LichHopIdAndYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
                                20,
                                30,
                                "LICH_HOP",
                                QuyTacDeNghiHuyCuocHop.HANH_DONG))
                .thenReturn(List.of(log));
        assertEquals(
                HttpStatus.FORBIDDEN,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.xuLyDeNghiHuy(10, 2, 100, "DONG_Y_HUY", "Tự duyệt"))
                        .getStatusCode());
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.xuLyDeNghiHuy(10, 1, 99, "TU_CHOI_HUY", "Yêu cầu cũ"))
                        .getStatusCode());
        verifyNoInteractions(lichSu);
    }

    @Test
    void tuChoiHuyGiuNguyenCuocHopVaLich() {
        var log = deNghi();
        var tuChoi = new LichSuPheDuyet();
        tuChoi.setHanhDong("TU_CHOI_HUY");
        tuChoi.setNguoiPheDuyet(duyet);
        when(logs.findById(100)).thenReturn(Optional.of(log));
        when(
                logs
                        .findByLichHop_LichHopIdAndYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
                                20,
                                30,
                                "LICH_HOP",
                                QuyTacDeNghiHuyCuocHop.HANH_DONG))
                .thenReturn(List.of(log), List.of(tuChoi, log));
        assertEquals(
                "KHONG_DONG_Y",
                service.xuLyDeNghiHuy(10, 1, 100, "TU_CHOI_HUY", "Chờ thêm").trangThai());
        assertEquals("DA_DUYET", hop.getTrangThai());
        assertEquals("DA_XAC_NHAN", lich.getTrangThai());
    }

    @Test
    void doiLichKhongChoQuyetDinhYeuCauCu() {
        lich.setTrangThai("THAY_THE");
        var lichMoi = new LichHop();
        lichMoi.setLichHopId(21);
        lichMoi.setTrangThai("DA_XAC_NHAN");
        hop.getDanhSachLichHop().add(lichMoi);
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.xuLyDeNghiHuy(10, 1, 100, "DONG_Y_HUY", "Lịch đã thay"))
                        .getStatusCode());
        verifyNoInteractions(lichSu);
    }

    LichSuPheDuyet deNghi() {
        var log = new LichSuPheDuyet();
        log.setLichSuPheDuyetId(100);
        log.setHanhDong("DE_NGHI_HUY");
        log.setNguoiPheDuyet(thuKy);
        log.setYKien("Thiếu người");
        return log;
    }

    static NguoiDung nguoi(int id) {
        var nd = new NguoiDung();
        nd.setNguoiDungId(id);
        nd.setHoTen("Người " + id);
        nd.setTrangThai("HOAT_DONG");
        return nd;
    }
}
