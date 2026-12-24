package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.YeuCauPheDuyet;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ChuyenCapPheDuyetServiceTest {
    private final HoSoPheDuyetKeHoachService hoSo = mock(HoSoPheDuyetKeHoachService.class);
    private final PhanQuyenPheDuyetService quyen = mock(PhanQuyenPheDuyetService.class);
    private final NguoiDungHienTaiService nguoiDung = mock(NguoiDungHienTaiService.class);
    private final LichSuPheDuyetService lichSu = mock(LichSuPheDuyetService.class);
    private final ThongBaoService thongBao = mock(ThongBaoService.class);
    private final ChuyenCapPheDuyetService service = new ChuyenCapPheDuyetService(
            hoSo,
            quyen,
            null,
            null,
            null,
            null,
            null,
            null,
            nguoiDung,
            lichSu,
            null,
            null,
            thongBao);

    @Test
    void khongChuyenCapKhiThieuLanDuyetTruoc() {
        assertEquals(
                HttpStatus.BAD_REQUEST,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.guiKeHoachLenCapTren(1, null, 2, 3, null)).getStatusCode());
        verifyNoInteractions(hoSo, quyen, nguoiDung, lichSu, thongBao);
    }

    @Test
    void khongTrinhLanhDaoKhiChuaTiepNhan() {
        CuocHop ch = new CuocHop();
        ch.setBuocXuLyHienTai("CHO_THU_KY_LANH_DAO");
        YeuCauPheDuyet yc = new YeuCauPheDuyet();
        when(hoSo.timVaKhoaCuocHop(1)).thenReturn(ch);
        when(hoSo.timVaKhoaYeuCau(ch, 2)).thenReturn(yc);
        assertEquals(
                HttpStatus.CONFLICT,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.trinhLanhDao(1, 2, 3, null)).getStatusCode());
        verify(quyen).kiemTraThuKyNhan(yc, 3);
        verifyNoInteractions(lichSu, thongBao);
    }
}
