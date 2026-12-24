package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.NhatKyHeThong;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.NhatKyHeThongRepository;

class NhatKyThamDuServiceTest {
    @Test
    void ghiVaDocMocQuayLaiCungGioRoiTruoc() {
        var repo = mock(NhatKyHeThongRepository.class);
        var service = new NhatKyThamDuService(repo);
        var tv = new ThanhVienCuocHop();
        var nd = new NguoiDung();
        nd.setHoTen("Nguyễn Thị Lan");
        tv.setNguoiDung(nd);
        var actor = new NguoiDung();
        actor.setNguoiDungId(2);
        var roi = LocalDateTime.of(2026, 12, 17, 9, 15);
        var quayLai = roi.plusMinutes(5);
        service.ghi(10, 3, 2, actor, tv, "QUAY_LAI", quayLai, roi);
        var cap = ArgumentCaptor.forClass(NhatKyHeThong.class);
        verify(repo).save(cap.capture());
        var row = cap.getValue();
        assertEquals("THAM_DU_CUOC_HOP", row.getDoiTuong());
        assertEquals(10, row.getDoiTuongId());
        assertSame(actor, row.getNguoiDung());
        when(repo.findByDoiTuongAndDoiTuongIdOrderByNhatKyIdDesc("THAM_DU_CUOC_HOP", 10))
                .thenReturn(List.of(row));
        var moc = service.lay(10).getFirst();
        assertEquals("Nguyễn Thị Lan", moc.hoTen());
        assertEquals("QUAY_LAI", moc.hanhDong());
        assertEquals(roi.toString(), moc.roiLucTruoc());
        assertEquals(quayLai.toString(), moc.thoiDiem());
    }
}
