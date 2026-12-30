package com.example.demo.dto.request;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

import static org.junit.jupiter.api.Assertions.*;

class PhanPhoiHoSoRequestTest {
    private final JsonMapper mapper = JsonMapper.builder()
            .enable(DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES)
            .build();

    private final String jsonCu = """
            {
              "nguoiNhan": ["kh-30", "tv-8"],
              "thongBao": true,
              "email": true,
              "tep": ["bien-ban", "ket-luan"],
              "banBienBan": 3,
              "banKetLuan": 1,
              "vanBan": ["bien-ban", "ket-luan"],
              "thuHoi": false,
              "guiLai": false
            """;

    @Test
    void giaoDienCuThieuKemLienKetVanGuiDuocEmailVaZip() throws Exception {
        PhanPhoiHoSoRequest lenh = mapper.readValue(jsonCu + "}", PhanPhoiHoSoRequest.class);
        assertFalse(lenh.kemLienKet());
        assertTrue(lenh.email());
        assertEquals(2, lenh.tep().size());
    }

    @Test
    void nullVaFalseDeuKhongGuiLienKet() throws Exception {
        for (String giaTri : new String[]{"null", "false"}) {
            PhanPhoiHoSoRequest lenh = mapper.readValue(
                    jsonCu + ", \"kemLienKet\": " + giaTri + "}", PhanPhoiHoSoRequest.class);
            assertFalse(lenh.kemLienKet());
        }
    }

    @Test
    void trueVanGiuLuaChonGuiLienKet() throws Exception {
        PhanPhoiHoSoRequest lenh = mapper.readValue(
                jsonCu + ", \"kemLienKet\": true}", PhanPhoiHoSoRequest.class);
        assertTrue(lenh.kemLienKet());
    }
}
