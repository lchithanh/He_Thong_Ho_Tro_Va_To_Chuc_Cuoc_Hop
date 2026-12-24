package com.example.demo.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class QuyTacPhieuBauTest {
    @Test
    void exact() {
        assertTrue(QuyTacPhieuBau.hopLe("EXACT_N", 3, 3));
        assertTrue(QuyTacPhieuBau.hopLe(null, 3, 3));
        assertFalse(QuyTacPhieuBau.hopLe("EXACT_N", 3, 2));
        assertFalse(QuyTacPhieuBau.hopLe("EXACT_N", 3, 4));
    }

    @Test
    void maxAndFree() {
        assertTrue(QuyTacPhieuBau.hopLe("MAX_N", 3, 1));
        assertFalse(QuyTacPhieuBau.hopLe("MAX_N", 3, 4));
        assertTrue(QuyTacPhieuBau.hopLe("FREE", 5, 5));
        assertTrue(QuyTacPhieuBau.hopLe("FREE", 5, 1));
        assertFalse(QuyTacPhieuBau.hopLe("FREE", 5, 0));
        assertFalse(QuyTacPhieuBau.hopLe("UNKNOWN", 5, 1));
    }
}
