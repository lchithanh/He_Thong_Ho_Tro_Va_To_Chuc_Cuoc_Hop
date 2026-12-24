package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import com.example.demo.entity.DeXuatCuocHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThongTinBoSungDeXuat;

class QuyTacLoiMoiHopTest {
    @Test
    void loaiThamDuTheoIdVanDungKhiDoiHoTenHoacDonVi() {
        var dx = new DeXuatCuocHop();
        dx
                .setThongTinBoSung(
                        new ThongTinBoSungDeXuat(
                                null,
                                null,
                                null,
                                null,
                                null,
                                null,
                                null,
                                null,
                                "Nguyễn Văn A · Phòng A · Cán bộ",
                                "Trần Văn B · Phòng B · Cán bộ",
                                null,
                                null));
        dx.ganDinhDanhThanhPhan("BAT_BUOC", List.of(11));
        dx.ganDinhDanhThanhPhan("TUY_CHON", List.of(12));
        assertEquals("BAT_BUOC", dx.loaiThamDuDeXuat(11, "Tên đã cập nhật"));
        assertEquals("NAM_THONG_TIN", dx.loaiThamDuDeXuat(12, "Đơn vị mới"));
        assertNull(dx.loaiThamDuDeXuat(13, "Nguyễn Văn A · Phòng A · Cán bộ"));
    }

    @Test
    void hoSoCuChiKhopKhiTrungBanChupCaNhan() {
        var dx = new DeXuatCuocHop();
        dx
                .setThongTinBoSung(
                        new ThongTinBoSungDeXuat(
                                null,
                                null,
                                null,
                                null,
                                null,
                                null,
                                null,
                                null,
                                "Đặng Hoàng Nam · Phòng Hành chính · Lãnh đạo",
                                "Trần Văn Minh · Phòng Hành chính · Trưởng phòng",
                                null,
                                null));
        assertEquals(
                "BAT_BUOC",
                dx.loaiThamDuDeXuat(1, "Đặng Hoàng Nam · Phòng Hành chính · Lãnh đạo"));
        assertEquals(
                "NAM_THONG_TIN",
                dx.loaiThamDuDeXuat(2, "Trần Văn Minh · Phòng Hành chính · Trưởng phòng"));
        assertNull(dx.loaiThamDuDeXuat(3, "Trần Văn Minh · Phòng Khác · Trưởng phòng"));
    }

    @Test
    void khongMoiLaiHoacThayPhanHoiNeuDaDiemDanh() {
        var tv = new ThanhVienCuocHop();
        tv.setTrangThaiMoi("TU_CHOI");
        assertTrue(QuyTacLoiMoiHop.coTheMoiLai(tv));
        assertTrue(QuyTacLoiMoiHop.coThePhanHoi(tv));
        tv.setThoiGianDoiChieuDiemDanh(LocalDateTime.now());
        assertFalse(QuyTacLoiMoiHop.coTheMoiLai(tv));
        assertFalse(QuyTacLoiMoiHop.coThePhanHoi(tv));
    }
}
