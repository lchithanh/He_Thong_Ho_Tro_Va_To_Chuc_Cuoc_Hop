package com.example.demo.ai.controller;

import org.junit.jupiter.api.Test;
import java.util.Set;
import static org.junit.jupiter.api.Assertions.*;

class AiTongHopGhiChuControllerTest {
    private static final String VALID = """
        {"thaoLuan":[],"ketLuan":[],"nhiemVu":[{"noiDung":"Bao cao","phuTrach":null,"nguon":[71]}],"canhBao":[]}
        """;
    @Test void acceptsMarkdownAndUnknownOptionalFields(){
        var result=AiTongHopGhiChuController.parseSummary("```json\n"+VALID+"```",Set.of(71));
        assertEquals("",result.nhiemVu().getFirst().phuTrach());
        assertEquals("",result.nhiemVu().getFirst().thoiHan());
    }
    @Test void rejectsUnknownSource(){
        assertThrows(IllegalArgumentException.class,()->AiTongHopGhiChuController.parseSummary(VALID,Set.of(72)));
    }
    @Test void rejectsMissingArray(){
        assertThrows(IllegalArgumentException.class,()->AiTongHopGhiChuController.parseSummary(VALID.replace(",\"canhBao\":[]",""),Set.of(71)));
    }
    @Test void rejectsNonIntegerSource(){
        assertThrows(IllegalArgumentException.class,()->AiTongHopGhiChuController.parseSummary(VALID.replace("[71]","[\"71\"]"),Set.of(71)));
    }
}
