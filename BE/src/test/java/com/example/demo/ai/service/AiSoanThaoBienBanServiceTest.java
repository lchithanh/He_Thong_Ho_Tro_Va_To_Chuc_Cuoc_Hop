package com.example.demo.ai.service;

import com.example.demo.ai.dto.response.AiSoanThaoBienBanResponses;
import com.example.demo.dto.response.GhiChuCuocHopResponses;

import com.example.demo.ai.client.AiGeminiClient;
import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiNguCanhCuocHop;
import com.example.demo.service.GhiChuCuocHopService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.BeforeEach;
import com.example.demo.ai.repository.AiSoanThaoBienBanRepository;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import com.example.demo.ai.exception.AiGeminiException;
import com.example.demo.ai.repository.AiPhienAmRepository.PhienAm;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses.GoiY;
import java.util.Map;
import org.mockito.ArgumentCaptor;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AiSoanThaoBienBanServiceTest {
    @Mock
    AiQuyenCuocHopService permissions;
    @Mock
    GhiChuCuocHopService notes;
    @Mock
    AiHoSoPhienAmService transcripts;
    @Mock
    AiNguCanhCuocHopService context;
    @Mock
    AiGeminiClient client;
    @Mock
    AiGeminiConfig config;
    @Mock
    JdbcClient jdbc;
    private AiSoanThaoBienBanService service;

    @BeforeEach
    void khoiTao() {
        service = new AiSoanThaoBienBanService(
                permissions,
                notes,
                transcripts,
                context,
                client,
                config,
                new AiSoanThaoBienBanRepository(jdbc));
    }

    @Test
    void refusesToSendMeetingDataWithoutExplicitConsent() {
        assertThrows(
                ResponseStatusException.class,
                () -> service.taoDuThao(10, 20, false));
        verifyNoInteractions(permissions, notes, transcripts, context, client, jdbc);
    }

    @Test
    void onlyCreatesMinutesDraftAfterMeetingHasEnded() {
        when(context.lay(10, 20))
                .thenReturn(
                        new AiNguCanhCuocHop(
                                10,
                                "Họp thử",
                                "DANG_DIEN_RA",
                                null,
                                null,
                                null,
                                null,
                                0,
                                0,
                                0,
                                0,
                                List.of()));

        assertThrows(
                ResponseStatusException.class,
                () -> service.taoDuThao(10, 20, true));

        verify(permissions).kiemTra(10, 20);
        verify(context).lay(10, 20);
        verifyNoInteractions(notes, transcripts, client, jdbc);
    }

    private AiNguCanhCuocHop endedMeeting(List<GoiY> results) {
        return new AiNguCanhCuocHop(
                10,
                "Tiêu đề nội bộ",
                "DA_KET_THUC",
                null,
                null,
                4,
                3,
                4,
                3,
                1,
                1,
                results);
    }

    private GoiY result(boolean abnormal) {
        return new GoiY(
                "BQ-8",
                "BIEU_QUYET",
                "Nội dung phiếu",
                "3/4 người đã bỏ phiếu",
                "Đồng phiếu",
                "Biểu quyết #8: Nội dung phiếu\n3/4 người đã bỏ phiếu\nĐồng phiếu",
                List.of(),
                abnormal);
    }

    @Test
    void fastModeSendsNotesButNotTranscriptsOrOfficialResults() {
        when(context.lay(10, 20)).thenReturn(endedMeeting(List.of(result(false))));
        when(notes.xem(10, 20))
                .thenReturn(
                        List
                                .of(
                                        new GhiChuCuocHopResponses.GhiChu(
                                                1,
                                                "Chủ đề",
                                                "Thư ký",
                                                "Ghi chú kiểm thử",
                                                "",
                                                1,
                                                List.of())));
        when(config.enabled()).thenReturn(true);
        when(config.apiKey()).thenReturn("test");
        when(config.analysisModel()).thenReturn("test-model");
        when(client.generateMinutes(eq("test-model"), anyList(), eq(false)))
                .thenThrow(new AiGeminiException("test", 503));

        assertThrows(AiGeminiException.class, () -> service.taoDuThao(10, 20, true, "NHANH", true));
        verifyNoInteractions(transcripts, jdbc);
        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<Map<String, Object>>> parts = ArgumentCaptor.forClass(List.class);
        verify(client).generateMinutes(eq("test-model"), parts.capture(), eq(false));
        String input = parts.getValue().get(1).get("text").toString();
        assertTrue(input.contains("Ghi chú kiểm thử"));
        assertFalse(input.contains("Nội dung phiếu"));
        assertFalse(input.contains("Tiêu đề nội bộ"));
        assertTrue(input.contains("\"phienAm\":[]"));
    }

    @Test
    void deepModeUsesEditedTranscriptOnly() {
        when(context.lay(10, 20)).thenReturn(endedMeeting(List.of()));
        when(notes.xem(10, 20)).thenReturn(List.of());
        when(transcripts.danhSach(10, 20))
                .thenReturn(
                        List
                                .of(
                                        new PhienAm(
                                                1,
                                                2,
                                                "model",
                                                "Nguồn gốc",
                                                "Nguồn hiệu chỉnh",
                                                2)));
        when(config.enabled()).thenReturn(true);
        when(config.apiKey()).thenReturn("test");
        when(config.analysisModel()).thenReturn("test-model");
        when(client.generateMinutes(eq("test-model"), anyList(), eq(true)))
                .thenThrow(new AiGeminiException("test", 503));

        assertThrows(
                AiGeminiException.class,
                () -> service.taoDuThao(10, 20, true, "CHUYEN_SAU", true));
        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<Map<String, Object>>> parts = ArgumentCaptor.forClass(List.class);
        verify(client).generateMinutes(eq("test-model"), parts.capture(), eq(true));
        String input = parts.getValue().get(1).get("text").toString();
        assertTrue(input.contains("Nguồn hiệu chỉnh"));
        assertFalse(input.contains("Nguồn gốc"));
    }

    @Test
    void ghepDungMucVaChiChenKetQuaMotLan() {
        var vote = result(false);
        var nguon = new GhiChuCuocHopService.DuLieuBienBan(
                "Phòng A", "An – Giám đốc", "Bình", "3. Thành viên có mặt (02)");
        String draft = AiSoanThaoBienBanService.ghepBienBan(endedMeeting(List.of(vote)), """
                [CHUONG_TRINH]
                Sơ kết quý I.
                [BAO_CAO]
                Đã hoàn thành.
                [THAO_LUAN]
                Đề nghị kiểm tra.
                [KET_LUAN]
                Giao tổ một kiểm tra.
                """, List.of(vote), nguon);
        int viTri = -1;
        for (String muc : List.of("Địa điểm: Phòng A", "Chủ trì: An – Giám đốc", "Thư ký: Bình",
                nguon.diemDanh(), "Sơ kết quý I.", "Đã hoàn thành.", "Đề nghị kiểm tra.",
                vote.noiDung(), "Giao tổ một kiểm tra.", "IV. KẾT THÚC")) {
            assertTrue(draft.indexOf(muc) > viTri, muc);
            viTri = draft.indexOf(muc);
        }
        assertTrue(draft.indexOf(vote.noiDung()) == draft.lastIndexOf(vote.noiDung()));
        assertFalse(draft.contains("[CHUONG_TRINH]"));
    }

    @Test
    void giuNoiDungNhapCuVaDanhDauBaoCaoThieu() {
        var muc = NoiDungThaoLuan.tach("Ý kiến A.\nKết luận cần xác nhận:\nGiao tổ một.");
        assertTrue(muc.thaoLuan().equals("Ý kiến A."));
        assertTrue(muc.ketLuan().contains("Giao tổ một."));
        assertTrue(muc.baoCao().contains("CẦN THƯ KÝ BỔ SUNG"));
    }

    @Test
    void assemblesExactOfficialResultsAndFlagsAbnormalSources() {
        var normal = result(false);
        String draft = AiSoanThaoBienBanService
                .ghepBienBan(
                        endedMeeting(List.of(normal)),
                        "Nội dung thảo luận",
                        List.of(normal));
        assertTrue(draft.contains(normal.noiDung()));
        assertTrue(draft.contains("Nội bộ có mặt: 3/4"));
        assertTrue(draft.contains("Khách ngoài có mặt: 1/1"));
        var abnormal = result(true);
        String flagged = AiSoanThaoBienBanService
                .ghepBienBan(
                        endedMeeting(List.of(abnormal)),
                        "Nội dung thảo luận",
                        List.of(abnormal));
        assertFalse(flagged.contains(abnormal.noiDung()));
        assertTrue(flagged.contains("CẦN THƯ KÝ KIỂM TRA NGUỒN: BQ-8"));
    }

    @Test
    void rejectsUnknownModeBeforeReadingSources() {
        assertThrows(
                ResponseStatusException.class,
                () -> service.taoDuThao(10, 20, true, "INVALID", false));
        verifyNoInteractions(permissions, context, notes, transcripts, client, jdbc);
    }

    @Test
    void cachedDraftIsReusedWithoutGeminiWhenSnapshotIsUnchanged() {
        when(context.lay(10, 20)).thenReturn(endedMeeting(List.of(result(false))));
        when(notes.xem(10, 20)).thenReturn(List.of());
        var stmt = mock(JdbcClient.StatementSpec.class, RETURNS_SELF);
        @SuppressWarnings("unchecked")
        JdbcClient.MappedQuerySpec<AiSoanThaoBienBanResponses.DuThao> query = mock(
                JdbcClient.MappedQuerySpec.class);
        when(jdbc.sql(anyString())).thenReturn(stmt);
        when(
                stmt
                        .query(
                                org.mockito.ArgumentMatchers.<org.springframework.jdbc.core.RowMapper<AiSoanThaoBienBanResponses
                                        .DuThao>>any()))
                .thenReturn(query);
        var existing = new AiSoanThaoBienBanResponses.DuThao(
                42,
                "Dự thảo đã lưu",
                "Bản đã tạo",
                new AiSoanThaoBienBanResponses.Nguon(0, 0, 1, 0, List.of("BQ-8")),
                "DU_THAO_AI",
                "NHANH",
                true);
        when(query.optional()).thenReturn(java.util.Optional.of(existing));

        assertEquals(existing, service.taoDuThao(10, 20, true, "NHANH", false));
        verify(stmt).param("user", 20);
        verify(stmt)
                .param(
                        eq("fingerprint"),
                        argThat(
                                (Object v) -> v instanceof String hash
                                        && hash.matches("[a-f0-9]{64}")));
        verifyNoInteractions(client, transcripts);
        verify(jdbc, times(1)).sql(anyString());
    }

    @Test
    void sourceChangeWhileGeneratingPreventsSaving() {
        when(context.lay(10, 20))
                .thenReturn(endedMeeting(List.of(result(false))), endedMeeting(List.of()));
        when(notes.xem(10, 20))
                .thenReturn(
                        List
                                .of(
                                        new GhiChuCuocHopResponses.GhiChu(
                                                1,
                                                "Chủ đề",
                                                "Thư ký",
                                                "Ghi chú kiểm thử",
                                                "",
                                                1,
                                                List.of())));
        when(config.enabled()).thenReturn(true);
        when(config.apiKey()).thenReturn("test");
        when(config.analysisModel()).thenReturn("test-model");
        when(client.generateMinutes(eq("test-model"), anyList(), eq(false)))
                .thenReturn(
                        new com.example.demo.ai.dto.AiGeminiResult(
                                "test-model",
                                "Nội dung",
                                1,
                                1,
                                2));
        var error = assertThrows(
                ResponseStatusException.class,
                () -> service.taoDuThao(10, 20, true, "NHANH", true));
        assertEquals(409, error.getStatusCode().value());
        verifyNoInteractions(jdbc);
    }

    @Test
    void systemDraftUsesRecordedSpeakersAndDoesNotInventConclusions() {
        var data = List
                .of(
                        new GhiChuCuocHopResponses.GhiChu(
                                1,
                                "Chủ đề",
                                "Nguyễn Thị Lan",
                                "Ý kiến",
                                "",
                                1,
                                List.of()),
                        new GhiChuCuocHopResponses.GhiChu(
                                2,
                                "",
                                "",
                                "Chưa rõ người nói",
                                "",
                                1,
                                List.of()));
        String result = AiSoanThaoBienBanService.tongHopHeThong(data);
        assertTrue(result.contains("Nguyễn Thị Lan [GC-1]: Ý kiến"));
        assertTrue(result.contains("Chưa xác định người phát biểu [GC-2]"));
        assertTrue(result.contains("CẦN THƯ KÝ BỔ SUNG: Kết luận"));
    }

    @Test
    void systemDraftRequiresPermissionsButNotExternalConsentOrGemini() {
        when(context.lay(10, 20)).thenReturn(endedMeeting(List.of(result(false))));
        when(notes.xem(10, 20))
                .thenReturn(
                        List
                                .of(
                                        new GhiChuCuocHopResponses.GhiChu(
                                                1,
                                                "",
                                                "Thư ký",
                                                "Ý kiến",
                                                "",
                                                1,
                                                List.of())));
        var stmt = mock(JdbcClient.StatementSpec.class, RETURNS_SELF);
        when(jdbc.sql(anyString())).thenReturn(stmt);
        when(
                stmt
                        .update(
                                any(org.springframework.jdbc.support.KeyHolder.class),
                                eq("ket_qua_ai_id")))
                .thenAnswer(call -> {
                    org.springframework.jdbc.support.KeyHolder holder = call.getArgument(0);
                    holder.getKeyList().add(Map.of("ket_qua_ai_id", 99));
                    return 1;
                });
        var draft = service.taoDuThao(10, 20, false, "HE_THONG", true);
        assertEquals("DU_THAO_HE_THONG", draft.trangThai());
        assertEquals("HE_THONG", draft.cheDo());
        assertTrue(draft.noiDung().contains("Thư ký [GC-1]: Ý kiến"));
        assertTrue(draft.noiDung().contains(result(false).noiDung()));
        verify(permissions, times(2)).kiemTra(10, 20);
        verifyNoInteractions(client, config, transcripts);
    }


    @Test
    void giuSoPhanKhiQuayLaiChuDeVaKhiChiCoKetLuan() {
        String text = AiSoanThaoBienBanService.tongHopHeThong(List.of(
                new GhiChuCuocHopResponses.GhiChu(1, " Kinh phí ", "Lan", "A", "", 1),
                new GhiChuCuocHopResponses.GhiChu(2, null, "Lê", "B", "", 1),
                new GhiChuCuocHopResponses.GhiChu(3, "Nhân sự", "An", "", "C", 1),
                new GhiChuCuocHopResponses.GhiChu(4, "Kinh phí", "Minh", "D", "E", 1)));
        assertTrue(text.contains("Phần 1 – Kinh phí\nLan [GC-1]: A\nMinh [GC-4]: D"));
        assertTrue(text.contains("Nội dung chung\nLê [GC-2]: B"));
        assertTrue(text.contains("Phần 1 – Kinh phí\nMinh [GC-4]: E\nPhần 2 – Nhân sự\nAn [GC-3]: C"));
    }
}
