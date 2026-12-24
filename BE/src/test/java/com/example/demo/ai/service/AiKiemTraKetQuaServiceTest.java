package com.example.demo.ai.service;

import com.example.demo.ai.exception.AiGeminiException;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AiKiemTraKetQuaServiceTest {
    private final AiKiemTraKetQuaService service = new AiKiemTraKetQuaService();
    private static final String VALID = """
        {"tomTat":"Hop","thaoLuan":[],"quyetDinhDuKien":[],"vanDeTonDong":[],
        "thongTinCanDoiChieu":[],"nhiemVu":[],"thongTinThieu":[]}
        """;

    @Test
    void acceptsValid() {
        assertEquals("Hop", service.kiemTra(VALID).tomTat());
    }

    @Test
    void rejectsMissingFields() {
        assertThrows(AiGeminiException.class, () -> service.kiemTra("{}"));
    }

    @Test
    void rejectsWrongType() {
        assertThrows(
                AiGeminiException.class,
                () -> service.kiemTra(VALID.replace("\"thaoLuan\":[]", "\"thaoLuan\":42")));
    }

    @Test
    void rejectsInvalidJson() {
        assertThrows(AiGeminiException.class, () -> service.kiemTra("not json"));
    }

    @Test
    void rejectsBlank() {
        assertThrows(AiGeminiException.class, () -> service.kiemTra(" "));
    }

    @Test
    void acceptsUnknownDeadline() {
        var result = service
                .kiemTra(
                        VALID
                                .replace(
                                        "\"nhiemVu\":[]",
                                        "\"nhiemVu\":[{\"noiDung\":\"Lap ke hoach\",\"phuTrach\":\"\",\"thoiHan\":\"\"}]"));
        assertEquals("", result.nhiemVu().getFirst().thoiHan());
    }
}
