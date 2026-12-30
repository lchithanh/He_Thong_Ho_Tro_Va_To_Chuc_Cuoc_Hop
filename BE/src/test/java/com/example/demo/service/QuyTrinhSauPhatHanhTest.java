package com.example.demo.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static com.example.demo.service.QuyTrinhSauPhatHanh.chuyen;

class QuyTrinhSauPhatHanhTest {
    @Test
    void chiChanDongHoSoKhiMocCuoiChuaXong() {
        String cho = """
                {"trangThai":"CHO_DUYET","phienBan":1}
                """;
        String xong = """
                {"trangThai":"DA_DUYET","phienBan":1}
                """;
        assertTrue(DuyetSauPhatHanhService.dangCho("[" + cho + "]"));
        assertFalse(DuyetSauPhatHanhService.dangCho("[" + cho + "," + xong + "]"));
        assertFalse(DuyetSauPhatHanhService.dangCho(null));
    }

    @Test
    void thuKyTrinhChuTriDuyet() {
        assertEquals("CHO_DUYET", chuyen(null, false, "TRINH"));
        assertEquals("DA_DUYET", chuyen("CHO_DUYET", true, "DUYET"));
        assertThrows(IllegalStateException.class, () -> chuyen("DA_DUYET", true, "DUYET"));
    }

    @Test
    void chuTriGiaoThuKyNhanVaTrinhLai() {
        assertEquals("CHO_TIEP_NHAN", chuyen(null, true, "GIAO"));
        assertEquals("DANG_XU_LY", chuyen("CHO_TIEP_NHAN", false, "NHAN"));
        assertEquals("CHO_DUYET", chuyen("DANG_XU_LY", false, "TRINH"));
        assertEquals("CAN_SUA", chuyen("CHO_DUYET", true, "TRA_LAI"));
        assertEquals("CHO_DUYET", chuyen("CAN_SUA", false, "TRINH"));
        assertEquals("TU_CHOI", chuyen("CHO_DUYET", true, "TU_CHOI"));
    }

    @Test
    void khongDuocBoQuaBuoc() {
        assertThrows(IllegalStateException.class, () -> chuyen("CHO_DUYET", false, "DUYET"));
        assertEquals("CHO_DUYET", chuyen("CHO_TIEP_NHAN", false, "TRINH"));
        assertThrows(IllegalStateException.class, () -> chuyen("DANG_XU_LY", true, "DUYET"));
        assertThrows(IllegalStateException.class, () -> chuyen("CHO_DUYET", true, "GIAO"));
        assertThrows(IllegalStateException.class, () -> chuyen(null, true, "TRINH"));
    }
}
