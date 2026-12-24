package com.example.demo.ai.controller;

import org.junit.jupiter.api.Test;
import java.util.Set;
import static org.junit.jupiter.api.Assertions.*;

class AiTongHopGhiChuControllerTest {
    private static final String VALID = """
        {"thaoLuan":[],"ketLuan":[],"nhiemVu":[{"noiDung":"Bao cao","phuTrach":null,"nguon":[71]}],"canhBao":[]}
        """;

    @Test
    void acceptsMarkdownAndUnknownOptionalFields() {
        var result = AiTongHopGhiChuController
                .parseSummary("```json\n" + VALID + "```", Set.of(71));
        assertEquals("", result.nhiemVu().getFirst().phuTrach());
        assertEquals("", result.nhiemVu().getFirst().thoiHan());
    }

    @Test
    void draftUsesSpeakerFromSourceNotTaskOwner() {
        var source = new com.example.demo.dto.response.GhiChuCuocHopResponses.GhiChu(
                71,
                "",
                "Nguyễn Thị Lan",
                "Đề xuất",
                "",
                1,
                java.util.List.of());
        var result = AiTongHopGhiChuController.parseSummary("""
          {"thaoLuan":[{"noiDung":"Đề xuất phương án","nguon":[71]}],"ketLuan":[],"nhiemVu":[{"noiDung":"Rà soát","phuTrach":"Trần Văn Minh","nguon":[71]}],"canhBao":[]}
          """, Set.of(71));
        var draft = AiTongHopGhiChuController.taoNoiDungNhap(result, java.util.List.of(source));
        assertTrue(draft.contains("Nguyễn Thị Lan: Đề xuất phương án"));
        assertTrue(draft.contains("Nguyễn Thị Lan: Rà soát — Phụ trách: Trần Văn Minh"));
        assertTrue(draft.contains("CẦN THƯ KÝ BỔ SUNG"));
    }

    @Test
    void rejectsUnknownSource() {
        assertThrows(
                IllegalArgumentException.class,
                () -> AiTongHopGhiChuController.parseSummary(VALID, Set.of(72)));
    }

    @Test
    void rejectsMissingArray() {
        assertThrows(
                IllegalArgumentException.class,
                () -> AiTongHopGhiChuController
                        .parseSummary(VALID.replace(",\"canhBao\":[]", ""), Set.of(71)));
    }

    @Test
    void rejectsNonIntegerSource() {
        assertThrows(
                IllegalArgumentException.class,
                () -> AiTongHopGhiChuController
                        .parseSummary(VALID.replace("[71]", "[\"71\"]"), Set.of(71)));
    }
}
