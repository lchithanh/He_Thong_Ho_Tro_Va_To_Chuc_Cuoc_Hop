package com.example.demo.service;

import com.example.demo.dto.request.XuatVanBanRequest;
import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.HoSoPhongHopResponses.VanBan;
import com.example.demo.dto.response.TepPhatHanhResponses.DanhSach;
import com.example.demo.dto.response.TepPhatHanhResponses.Tep;
import com.example.demo.entity.CuocHop;
import com.example.demo.repository.CuocHopRepository;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class XuatHoSoServiceTest {
    @Mock private CuocHopRepository cuocHop;
    @Mock private HoSoPhongHopService hoSoPhongHop;
    @Mock private TepPhatHanhService tepPhatHanh;
    @Mock private XuatVanBanService xuatVanBan;
    @Mock private DiemDanhPhanPhoiService diemDanh;
    @InjectMocks private XuatHoSoService service;

    @BeforeEach
    void chuanBi() {
        CuocHop hop = new CuocHop();
        hop.setCuocHopId(7);
        hop.setTieuDe("Họp thử");
        when(cuocHop.findByIdForUpdate(7)).thenReturn(Optional.of(hop));
    }

    private VanBan ban(boolean duocCap) {
        return new VanBan("A", "B", "DA_PHAT_HANH", true, List.of(),
                new LichSuVanBanPhatHanh.HieuLuc("A", "B", "HIEN_HANH", 2, List.of(), duocCap));
    }

    private HoSo hoSo(boolean quanLy, VanBan bb, VanBan kl) {
        return new HoSo("", List.of(), List.of(), List.of(), bb, kl, false, quanLy);
    }

    @Test
    void thanhVienKhongDuocCapKhongTaiDuocHoSo() {
        when(hoSoPhongHop.xem(7, 2)).thenReturn(hoSo(false, ban(false), ban(false)));
        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> service.tai(7, 2, "van-ban")).getStatusCode().value());
        assertEquals(403, assertThrows(ResponseStatusException.class,
                () -> service.tai(7, 2, "xlsx")).getStatusCode().value());
        verifyNoInteractions(tepPhatHanh, diemDanh, xuatVanBan);
    }

    @Test
    void thanhVienChiTaiBanDuocCapVaExcelRutGon() throws IOException {
        when(hoSoPhongHop.xem(7, 2)).thenReturn(hoSo(false, ban(true), ban(false)));
        when(tepPhatHanh.danhSach(7, "bien-ban", 2)).thenReturn(
                new DanhSach(2, false, List.of(new Tep(2, "bb.pdf", "", "", null)), true));
        byte[] pdf = "%PDF-1.7 test".getBytes(java.nio.charset.StandardCharsets.US_ASCII);
        when(tepPhatHanh.tai(7, "bien-ban", 2, 2)).thenReturn(pdf);
        when(diemDanh.taoExcel(7, "Họp thử")).thenReturn(new byte[]{3});

        Map<String, byte[]> tep = docZip(service.tai(7, 2, "van-ban"));
        assertEquals(Set.of("BienBan-v2.pdf", "DanhSachDiemDanh.xlsx"), tep.keySet());
        assertArrayEquals(pdf, tep.get("BienBan-v2.pdf"));
        verify(tepPhatHanh, never()).danhSach(7, "ket-luan", 2);
        verifyNoInteractions(xuatVanBan);
    }

    @Test
    void quanLyTaiHoSoDayDuVaTaoBanSaoKhiChuaCoPdf() throws IOException {
        when(hoSoPhongHop.xem(7, 1)).thenReturn(hoSo(true, ban(false), ban(false)));
        when(tepPhatHanh.danhSach(7, "bien-ban", 1)).thenReturn(new DanhSach(2, false, List.of(), true));
        when(tepPhatHanh.danhSach(7, "ket-luan", 1)).thenReturn(new DanhSach(2, false, List.of(), true));
        when(xuatVanBan.taoBanSao(any(XuatVanBanRequest.class), eq("pdf"))).thenReturn(new byte[]{1});
        when(diemDanh.taoExcelQuanLy(7, "Họp thử")).thenReturn(new byte[]{3});
        assertEquals(Set.of("BienBan-BanSao-v2.pdf", "KetLuan-BanSao-v2.pdf", "DanhSachDiemDanh.xlsx"),
                docZip(service.tai(7, 1, "zip")).keySet());
    }

    @Test
    void khongTaiNeuPhienBanDaThayDoi() {
        when(hoSoPhongHop.xem(7, 2)).thenReturn(hoSo(false, ban(true), null));
        when(tepPhatHanh.danhSach(7, "bien-ban", 2)).thenReturn(new DanhSach(3, false, List.of(), true));
        assertEquals(409, assertThrows(ResponseStatusException.class,
                () -> service.tai(7, 2, "van-ban")).getStatusCode().value());
        verifyNoInteractions(diemDanh, xuatVanBan);
    }

    private Map<String, byte[]> docZip(byte[] file) throws IOException {
        Map<String, byte[]> ds = new LinkedHashMap<>();
        try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(file))) {
            ZipEntry tep;
            while ((tep = zip.getNextEntry()) != null) ds.put(tep.getName(), zip.readAllBytes());
        }
        return ds;
    }
}
