package com.example.demo.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class QuyTacCheDoBauChonTest {
    @Test
    void chiChoTaoHaiCheDo() {
        assertTrue(QuyTacCheDoBauChon.hopLeKhiTao("AN_DANH"));
        assertTrue(QuyTacCheDoBauChon.hopLeKhiTao("CONG_KHAI"));
        assertFalse(QuyTacCheDoBauChon.hopLeKhiTao("LICH_SU"));
        assertFalse(QuyTacCheDoBauChon.hopLeKhiTao(null));
    }

    @Test
    void chiCongKhaiSauKhiDong() {
        for (String tt : new String[] { "NHAP", "DANG_MO", "DA_HUY", "DA_CHOT", "CHO_PHAN_DINH" }) {
            assertFalse(QuyTacCheDoBauChon.duocXemPhieuCongKhai("AN_DANH", tt));
            assertFalse(QuyTacCheDoBauChon.duocXemPhieuCongKhai("LICH_SU", tt));
        }
        assertFalse(QuyTacCheDoBauChon.duocXemPhieuCongKhai("CONG_KHAI", "DANG_MO"));
        assertFalse(QuyTacCheDoBauChon.duocXemPhieuCongKhai("CONG_KHAI", "DA_HUY"));
        assertTrue(QuyTacCheDoBauChon.duocXemPhieuCongKhai("CONG_KHAI", "DA_CHOT"));
        assertTrue(QuyTacCheDoBauChon.duocXemPhieuCongKhai("CONG_KHAI", "CHO_PHAN_DINH"));
    }
}
