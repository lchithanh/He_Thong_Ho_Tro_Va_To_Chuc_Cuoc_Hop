package com.example.demo.service;

import com.example.demo.dto.ThongTinBoSungDeXuatDto;
import com.example.demo.dto.request.TaoDeXuatCuocHopRequest;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.DeXuatCuocHop;
import com.example.demo.repository.NguoiDungRepository;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class NoiDungDeXuatServiceTest {
    private final NguoiDungRepository repo = mock(NguoiDungRepository.class);
    private final NoiDungDeXuatService service = new NoiDungDeXuatService(repo);

    private ThongTinBoSungDeXuatDto thongTin(List<Integer> batBuoc, List<Integer> namThongTin) {
        return new ThongTinBoSungDeXuatDto(
                "Kết quả",
                List.of(LocalDateTime.of(2027, 1, 2, 8, 0)),
                null,
                null,
                null,
                null,
                "Người A · Phòng A\nPhòng B",
                "Người C · Phòng C",
                null,
                null,
                batBuoc,
                namThongTin);
    }

    private CuocHop hopCu() {
        var h = new CuocHop();
        h.setLoaiHinh("TRUC_TIEP");
        var dx = new DeXuatCuocHop();
        h.setDeXuat(dx);
        dx.setThongTinBoSung(thongTin(null, null).denHoSo("TRUC_TIEP"));
        dx.ganDinhDanhThanhPhan("BAT_BUOC", Arrays.asList(1, null));
        dx.ganDinhDanhThanhPhan("TUY_CHON", List.of(3));
        return h;
    }

    @Test
    void giuDinhDanhKhiSuaBanNhapVoiDtoCu() {
        var hop = hopCu();
        var request = new TaoDeXuatCuocHopRequest();
        request.setLoaiHinh("TRUC_TIEP");
        request.setThongTinDeXuat(thongTin(null, null));
        service.luuNoiDungDeXuat(hop, request);
        var dto = ThongTinBoSungDeXuatDto.tuDeXuat(hop.getDeXuat());
        assertEquals(Arrays.asList(1, null), dto.idsBatBuoc());
        assertEquals(List.of(3), dto.idsNamThongTin());
        assertEquals("BAT_BUOC", hop.getDeXuat().loaiThamDuDeXuat(1, "Tên đã đổi"));
        assertEquals("NAM_THONG_TIN", hop.getDeXuat().loaiThamDuDeXuat(3, "Tên đã đổi"));
        verifyNoInteractions(repo);
    }

    @Test
    void tuChoiGanTrungNguoiGiuaHaiLoai() {
        var hop = hopCu();
        var request = new TaoDeXuatCuocHopRequest();
        request.setLoaiHinh("TRUC_TIEP");
        request.setThongTinDeXuat(thongTin(Arrays.asList(1, null), List.of(1)));
        assertThrows(ResponseStatusException.class, () -> service.luuNoiDungDeXuat(hop, request));
        assertEquals(List.of(3), hop.getDeXuat().idsThanhPhan("TUY_CHON"));
    }
}
