package com.example.demo.service;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection.Luot;

class QuyTacKetThucCuocHopTest {
    private Luot l(int id, Integer prev, int election, int stage, String status) {
        return new Luot(id, prev, election, "Cuộc bầu " + election, stage, status);
    }

    private List<Integer> ids(Luot... ds) {
        return QuyTacKetThucCuocHop.luotCanXuLy(List.of(ds)).stream().map(Luot::vongBauId).toList();
    }

    @Test
    void bauPhuNhieuLanChiHienLuotCanXuLy() {
        assertEquals(
                List.of(3),
                ids(
                        l(1, null, 1, 1, "CHO_PHAN_DINH"),
                        l(2, 1, 1, 1, "CHO_PHAN_DINH"),
                        l(3, 2, 1, 1, "NHAP")));
        assertEquals(
                List.of(3),
                ids(
                        l(1, null, 1, 1, "CHO_PHAN_DINH"),
                        l(2, 1, 1, 1, "CHO_PHAN_DINH"),
                        l(3, 2, 1, 1, "DANG_MO")));
    }

    @Test
    void vongChinhKeTiepVaCuocBauKhacVanChan() {
        assertEquals(
                List.of(2, 3),
                ids(
                        l(1, null, 1, 1, "DA_CHOT"),
                        l(2, 1, 1, 2, "NHAP"),
                        l(3, null, 2, 1, "DANG_MO")));
    }

    @Test
    void ketQuaDaChotHoacDungKhongChan() {
        assertEquals(List.of(), ids(l(1, null, 1, 1, "DA_CHOT"), l(2, null, 2, 1, "DA_HUY")));
    }

    @Test
    void chuoiThieuHoacSaiLienKetVanChan() {
        assertEquals(List.of(1), ids(l(1, null, 1, 1, "CHO_PHAN_DINH")));
        assertEquals(List.of(1, 2), ids(l(1, null, 1, 1, "CHO_PHAN_DINH"), l(2, 1, 2, 1, "NHAP")));
        assertEquals(List.of(1, 2), ids(l(1, null, 1, 1, "CHO_PHAN_DINH"), l(2, 1, 1, 2, "NHAP")));
    }

    @Test
    void chuoiLapKhongLamRongDanhSach() {
        assertEquals(
                List.of(1, 2),
                ids(l(1, 2, 1, 1, "CHO_PHAN_DINH"), l(2, 1, 1, 1, "CHO_PHAN_DINH")));
    }
}
