package com.example.demo.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;
import com.example.demo.controller.LoiMoiKhachController.PhanHoi;

class LoiMoiKhachControllerTest {
    @Test
    void phanHoiLichMoiChoPhepThieuHoacNullNhanDoiLich() throws Exception {
        var mapper = JsonMapper.builder().build();
        for (boolean y : new boolean[] { true, false }) {
            for (String extra : new String[] { "", ",\"nhanDoiLich\":null" }) {
                var json = "{\"thamDu\":" + y + ",\"lichHopId\":42" + extra + "}";
                var form = mapper.readValue(json, PhanHoi.class);
                assertEquals(Boolean.valueOf(y), form.thamDu());
                assertEquals(Integer.valueOf(42), form.lichHopId());
                assertNull(form.nhanDoiLich());
            }
        }
    }
}
