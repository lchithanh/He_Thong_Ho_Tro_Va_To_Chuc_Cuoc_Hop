package com.example.demo.service;

import com.example.demo.dto.response.GhiChuCuocHopResponses;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.example.demo.entity.CuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.ai.client.AiGeminiClient;
import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

class TroLyVanBanServiceTest {
    private final CuocHopRepository hops = mock(CuocHopRepository.class);
    private final QuyenKetLuanService quyen = mock(QuyenKetLuanService.class);
    private final GhiChuCuocHopService so = mock(GhiChuCuocHopService.class);
    private final BienBanCuocHopRepository bienBan = mock(BienBanCuocHopRepository.class);
    private final AiGeminiClient gemini = mock(AiGeminiClient.class);
    private final AiGeminiConfig config = mock(AiGeminiConfig.class);
    private final LichSuTroLyService lichSu = mock(LichSuTroLyService.class);
    private final TroLyVanBanService service = new TroLyVanBanService(
            hops,
            mock(KetLuanCuocHopRepository.class),
            quyen,
            so,
            mock(GoiYKetQuaBienBanService.class),
            bienBan,
            gemini,
            config,
            lichSu);

    private CuocHop hopDaKetThuc() {
        var hop = mock(CuocHop.class);
        when(hop.getTrangThai()).thenReturn("DA_KET_THUC");
        when(hops.findById(1)).thenReturn(Optional.of(hop));
        ReflectionTestUtils.setField(service, "url", "");
        return hop;
    }

    @Test
    void chiLayNoiDungChotVaMaGhiChu() {
        hopDaKetThuc();
        when(so.xem(1, 6))
                .thenReturn(
                        List
                                .of(
                                        new GhiChuCuocHopResponses.GhiChu(
                                                7,
                                                "A",
                                                "Lan",
                                                "Nháp",
                                                "Chọn A",
                                                2,
                                                List.of()),
                                        new GhiChuCuocHopResponses.GhiChu(
                                                8,
                                                "B",
                                                "Lan",
                                                "Nháp",
                                                " ",
                                                1)));
        var kq = service.tao(1, 6, "ket-luan", false, null);
        assertTrue(kq.noiDung().contains("[GC-7] Chọn A"));
        assertFalse(kq.noiDung().contains("GC-8"));
        assertFalse(kq.noiDung().contains("Nháp"));
        assertFalse(kq.aiSanSang());
    }

    @Test
    void ghiChuLapBatThuongChanGuiDuLieuChoAi() {
        hopDaKetThuc();
        when(so.xem(1, 6))
                .thenReturn(
                        List
                                .of(
                                        new GhiChuCuocHopResponses.GhiChu(
                                                79,
                                                "Ghi chú",
                                                "Lan",
                                                "",
                                                "aaaaaaaaaaaaaaaaaa",
                                                1)));
        var kq = service.tao(1, 6, "ket-luan", false, null);
        assertFalse(kq.aiSanSang());
        assertTrue(
                kq
                        .canhBao()
                        .contains(
                                "Có ghi chú chứa chuỗi ký tự lặp bất thường. Hãy chỉnh sửa hoặc loại bỏ ghi chú không có nội dung thực chất trước khi gửi dữ liệu cho AI."));
        assertTrue(kq.noiDung().contains("[GC-79] aaaaaaaaaaaaaaaaaa"));
        verifyNoInteractions(gemini);
    }

    @Test
    void khongDocGhiChuKhiThieuQuyen() {
        var hop = hopDaKetThuc();
        doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN)).when(quyen).kiemTraThuKy(hop, 9);
        assertThrows(
                ResponseStatusException.class,
                () -> service.tao(1, 9, "ket-luan", false, null));
        verifyNoInteractions(so);
    }

    @Test
    void chiGuiBienBanHienHanhSauXacNhan() {
        hopDaKetThuc();
        var bb = mock(BienBanCuocHop.class);
        when(bienBan.findByCuocHop_CuocHopId(1)).thenReturn(Optional.of(bb));
        when(bb.getTrangThai()).thenReturn("DA_PHAT_HANH");
        when(bb.getNoiDungChinhThuc()).thenReturn("Bản gốc");
        when(bb.getLichSuSauPhatHanh())
                .thenReturn(
                        LichSuVanBanPhatHanh
                                .ghi(
                                        null,
                                        "A",
                                        "Bản gốc",
                                        null,
                                        1,
                                        "Lan",
                                        new LichSuVanBanPhatHanh.Lan(
                                                2,
                                                "THAY_THE",
                                                "Sửa",
                                                "A",
                                                "Nội dung mới",
                                                1,
                                                "Lan",
                                                "2026-12-12")));
        when(config.enabled()).thenReturn(true);
        when(config.apiKey()).thenReturn("test");
        when(config.analysisModel()).thenReturn("model");
        var xem = service.tao(1, 6, "ket-luan", false, null);
        assertTrue(xem.bienBanThamChieu().contains("Nội dung mới"));
        assertFalse(xem.bienBanThamChieu().contains("Bản gốc"));
        assertTrue(xem.noiDung().isEmpty());
        verifyNoInteractions(gemini);
        when(gemini.generate(eq("model"), anyList()))
                .thenReturn(new AiGeminiResult("model", "{\"noiDung\":\"Gợi ý\",\"canhBao\":[\"Kiểm tra thời hạn\"]}", 1, 1, 2));
        var banThao = service.tao(1, 6, "ket-luan", true, xem.maNguon());
        assertEquals("Gợi ý", banThao.noiDung());
        assertEquals("Kiểm tra thời hạn", banThao.canhBao());
        when(bb.getLichSuSauPhatHanh()).thenReturn(null);
        assertThrows(
                ResponseStatusException.class,
                () -> service.tao(1, 6, "ket-luan", true, xem.maNguon()));
        verify(lichSu).ghi(1, 6, "ket-luan", xem.maNguon(), "Gợi ý");
        verify(gemini, times(1)).generate(eq("model"), anyList());
    }
}
