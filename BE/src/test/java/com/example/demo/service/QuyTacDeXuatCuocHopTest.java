package com.example.demo.service;

import com.example.demo.dto.request.TaoDeXuatCuocHopRequest;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;

class QuyTacDeXuatCuocHopTest {
    private TaoDeXuatCuocHopRequest hopLe() {
        var request = new TaoDeXuatCuocHopRequest();
        request.setTieuDe("Họp triển khai");
        request.setLoaiHinh("TRUC_TIEP");
        request.setPhamViCuocHop("LIEN_PHONG_BAN");
        request.setThoiLuongDuKienPhut(60);
        return request;
    }

    @Test
    void chapNhanDeXuatHopLe() {
        assertDoesNotThrow(() -> QuyTacDeXuatCuocHop.kiemTraDuLieuDeXuat(hopLe()));
    }

    @Test
    void tuChoiThoiLuongKhongHopLe() {
        var request = hopLe();
        request.setThoiLuongDuKienPhut(0);
        assertThrows(
                ResponseStatusException.class,
                () -> QuyTacDeXuatCuocHop.kiemTraDuLieuDeXuat(request));
    }

    @Test
    void tuChoiPhamViKhongHopLe() {
        var request = hopLe();
        request.setPhamViCuocHop("NHOM");
        assertThrows(
                ResponseStatusException.class,
                () -> QuyTacDeXuatCuocHop.kiemTraDuLieuDeXuat(request));
    }
}
