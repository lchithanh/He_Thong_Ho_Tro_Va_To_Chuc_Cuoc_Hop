package com.example.demo.service;

import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.HoSoPhongHopResponses.VanBan;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DiemDanhPhanPhoiServiceTest {
    @Mock private HoSoPhongHopService hoSo;
    @Mock private KhachNgoaiCuocHopService loiMoi;
    @Mock private PhongKhachService phong;
    @Mock private TepPhatHanhService tep;
    @Mock private ThanhVienCuocHopRepository thanhVien;
    @Mock private KhachMoiCuocHopRepository khachMoi;
    @InjectMocks private DiemDanhPhanPhoiService service;

    private HoSo hoSoNoiBo(boolean duocTaiZip) {
        var ban = new LichSuVanBanPhatHanh.HieuLuc("A", "B", "HIEN_HANH", 1, List.of(), duocTaiZip);
        VanBan bienBan = new VanBan("A", "B", "DA_PHAT_HANH", true, List.of(), ban);
        return new HoSo("", List.of(), List.of(), List.of(), bienBan, null, false, false);
    }

    @Test
    void quyenXemKhongTuCapBangDiemDanh() {
        when(hoSo.xem(7, 2)).thenReturn(hoSoNoiBo(false));
        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> service.choThanhVien(7, 2)).getStatusCode().value());
        verifyNoInteractions(thanhVien, khachMoi);
    }

    @Test
    void thanhVienDuocCapTaiDuHaiTrangDiemDanh() throws IOException {
        when(hoSo.xem(7, 2)).thenReturn(hoSoNoiBo(true));
        var excel = docZip(service.choThanhVien(7, 2));
        assertTrue(excel.containsKey("xl/worksheets/sheet1.xml"));
        assertTrue(excel.containsKey("xl/worksheets/sheet2.xml"));
    }

    @Test
    void khachChiNhanDungBanDuocCapVaDiemDanh() throws IOException {
        var hop = new CuocHop();
        hop.setCuocHopId(7);
        var khach = new KhachMoiCuocHop();
        khach.setCuocHop(hop);
        when(loiMoi.timLoiMoi("ma")).thenReturn(khach);
        when(phong.pdfDuocCap(khach)).thenReturn(Map.of("bien-ban", 1, "ket-luan", 2),
                Map.of("ket-luan", 2), Map.of());
        when(tep.taiChoKhach(hop, "bien-ban", 1)).thenReturn(new byte[]{1});
        when(tep.taiChoKhach(hop, "ket-luan", 2)).thenReturn(new byte[]{2});

        var du = docZip(service.zipChoKhach("ma"));
        assertEquals(Set.of("BienBan-v1.pdf", "KetLuan-v2.pdf", "DanhSachDiemDanh.xlsx"), du.keySet());
        assertTrue(docZip(du.get("DanhSachDiemDanh.xlsx")).containsKey("xl/workbook.xml"));
        var mot = docZip(service.zipChoKhach("ma"));
        assertEquals(Set.of("KetLuan-v2.pdf", "DanhSachDiemDanh.xlsx"), mot.keySet());
        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> service.zipChoKhach("ma")).getStatusCode().value());
    }

    private Map<String, byte[]> docZip(byte[] data) throws IOException {
        Map<String, byte[]> ds = new HashMap<>();
        try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(data))) {
            ZipEntry tep;
            while ((tep = zip.getNextEntry()) != null) {
                ds.put(tep.getName(), zip.readAllBytes());
            }
        }
        return ds;
    }
}
