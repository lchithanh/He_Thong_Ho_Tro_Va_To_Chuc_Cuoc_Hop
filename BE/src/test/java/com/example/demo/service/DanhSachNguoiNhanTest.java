package com.example.demo.service;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.PhanPhoiHoSoRequest;
import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.HoSoPhongHopResponses.VanBan;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.NguoiNhan;
import com.example.demo.dto.response.TepPhatHanhResponses.DanhSach;
import com.example.demo.dto.response.TepPhatHanhResponses.Tep;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoi;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DanhSachNguoiNhanTest {
    @Mock private ChiaSeHoSoService chiaSe;
    @Mock private CuocHopRepository cuocHop;
    @Mock private ThanhVienCuocHopRepository thanhVien;
    @Mock private KhachMoiCuocHopRepository khachMoi;
    @Mock private PhanCongXuLyKeHoachService phanCong;
    @Mock private PhongKhachService phongKhach;
    @Mock private TepPhatHanhService tep;
    @Mock private LienKetLoiMoiKhachService lienKet;
    @Mock private EmailHoSoService email;
    @Mock private CapNhatHoSoRealtime realtime;
    @Mock private DiemDanhPhanPhoiService diemDanh;
    @Mock private QuyenPhanPhoiService quyenPhanPhoi;
    @InjectMocks private PhanPhoiHoSoService phanPhoi;

    private final CuocHop hop = new CuocHop();

    @BeforeEach
    void chuanBiBienBanDaCapChoThanhVien() {
        hop.setCuocHopId(7);
        when(cuocHop.findById(7)).thenReturn(Optional.of(hop));

        when(quyenPhanPhoi.nguoiNhanNoiBo(7, "bien-ban", 1)).thenReturn(Set.of(2));
        com.example.demo.dto.response.PhanPhoiHoSoResponses.TheoDoi theoDoi =
                new com.example.demo.dto.response.PhanPhoiHoSoResponses.TheoDoi(java.util.Map.of(), Set.of());
        when(quyenPhanPhoi.theoDoi(7, "bien-ban", 1)).thenReturn(theoDoi);
        when(quyenPhanPhoi.theoDoi(7, "ket-luan", 0)).thenReturn(theoDoi);
        String goc = LichSuVanBanPhatHanh.ghiPhatHanhLanDau(null, "A", "B", null, 1, "Lan");
        VanBan vanBan = new VanBan("A", "B", "DA_PHAT_HANH", true, List.of(),
                LichSuVanBanPhatHanh.xem("A", "B", goc));
        when(chiaSe.kiemTraQuyen(7, 1)).thenReturn(new HoSo("", List.of(), List.of(), List.of(), vanBan, null, false));

        NguoiDung nguoiNhan = new NguoiDung();
        nguoiNhan.setNguoiDungId(2);
        nguoiNhan.setHoTen("An");
        NguoiDung chuTri = new NguoiDung();
        chuTri.setNguoiDungId(3);
        when(chiaSe.nguoiNhanNoiBo(7, 1)).thenReturn(List.of(chuTri, nguoiNhan));
        when(phanCong.quanLyHoSo(hop, 3)).thenReturn(true);
    }

    @Test
    void chuaCoPdfChiLayThanhVienKhongQuanLyHoSo() {
        when(tep.danhSach(7, "bien-ban", 1)).thenReturn(new DanhSach(1, true, List.of(), true));
        NguoiNhan an = new NguoiNhan("tv-2", "An", false, false, Set.of(), Set.of("bien-ban"));
        assertEquals(List.of(an), phanPhoi.xem(7, 1).danhSach());
        verifyNoInteractions(khachMoi, phongKhach);
    }

    @Test
    void trungIdVanTachNoiBoVaKhachChiLayLoiMoiHopLe() {
        Tep pdf = new Tep(1, "bien-ban.pdf", "", "Lan", null);
        when(tep.danhSach(7, "bien-ban", 1)).thenReturn(new DanhSach(1, false, List.of(pdf), true));
        KhachMoiCuocHop khach = taoLoiMoi(2, "DONG_Y", "HOAT_DONG");
        when(khachMoi.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(7))
                .thenReturn(List.of(khach, taoLoiMoi(4, "TU_CHOI", "HOAT_DONG"),
                        taoLoiMoi(5, "DONG_Y", "BI_KHOA"), new KhachMoiCuocHop()));
        when(phongKhach.duocNhanPdf(khach, "bien-ban", 1)).thenReturn(true);

        Set<String> bienBanPdf = Set.of("bien-ban");
        NguoiNhan an = new NguoiNhan("tv-2", "An", false, false, bienBanPdf, bienBanPdf);
        NguoiNhan binh = new NguoiNhan("kh-2", "Bình", true, true, bienBanPdf, bienBanPdf);
        assertEquals(List.of(an, binh), phanPhoi.xem(7, 1).danhSach());
    }

    @Test
    void chiCapMotLanChoKhachDuTrungDongVaTrungIdVoiThanhVien() {
        when(cuocHop.findByIdForUpdate(7)).thenReturn(Optional.of(hop));
        Tep pdf = new Tep(1, "bien-ban.pdf", "", "Lan", null);
        when(tep.danhSach(7, "bien-ban", 1)).thenReturn(new DanhSach(1, false, List.of(pdf), true));
        KhachMoiCuocHop khach = taoLoiMoi(2, "DONG_Y", "HOAT_DONG");
        when(khachMoi.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(7))
                .thenReturn(List.of(khach, khach));

        PhanPhoiHoSoRequest lenh = new PhanPhoiHoSoRequest(
                Set.of("kh-2"), false, false, Set.of(), 1, 0, Set.of("bien-ban"), false);
        phanPhoi.chuanBi(7, 1, lenh);

        verify(quyenPhanPhoi).capNhat(7, "bien-ban", 1, null, 2, false, null);
    }

    @Test
    void urlSaiVanXemDanhSachPhanPhoiDuoc() {
        when(lienKet.diaChiWeb()).thenThrow(new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE));
        when(tep.danhSach(7, "bien-ban", 1)).thenReturn(new DanhSach(1, true, List.of(), true));
        com.example.demo.dto.response.PhanPhoiHoSoResponses.TuyChon mau = phanPhoi.xem(7, 1);
        assertEquals("", mau.lienKet());
        assertEquals("", mau.congKhach());
        assertEquals(1, mau.danhSach().size());
    }

    @Test
    void guiZipChoKhachKhiChiChayLocalhost() {
        when(cuocHop.findByIdForUpdate(7)).thenReturn(Optional.of(hop));
        when(lienKet.diaChiWeb()).thenReturn("http://localhost:5173");
        when(email.loiCauHinh()).thenReturn("");
        Tep pdf = new Tep(1, "bien-ban.pdf", "", "Lan", null);
        when(tep.danhSach(7, "bien-ban", 1)).thenReturn(new DanhSach(1, false, List.of(pdf), true));
        KhachMoiCuocHop khach = taoLoiMoi(2, "DONG_Y", "HOAT_DONG");
        when(khachMoi.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(7))
                .thenReturn(List.of(khach));
        when(tep.tai(7, "bien-ban", 1, 1)).thenReturn(new byte[]{1});
        when(diemDanh.taoExcel(7, hop.getTieuDe())).thenReturn(new byte[]{2});

        PhanPhoiHoSoRequest lenh = new PhanPhoiHoSoRequest(
                Set.of("kh-2"), false, true, Set.of("bien-ban"), 1, 0, Set.of("bien-ban"), false);
        PhanPhoiHoSoService.DotGui dot = phanPhoi.chuanBi(7, 1, lenh);
        verify(quyenPhanPhoi).capNhat(7, "bien-ban", 1, null, 2, false, dot.dot());
        assertEquals(1, dot.thu().size());
        assertEquals("", dot.thu().getFirst().url());
        assertEquals('P', (char) dot.zip()[0]);
    }

    @Test
    void chiGuiLinkCongKhaiKhiDuocChon() {
        when(cuocHop.findByIdForUpdate(7)).thenReturn(Optional.of(hop));
        when(lienKet.diaChiWeb()).thenReturn("https://emeeting.example.com");
        when(email.loiCauHinh()).thenReturn("");
        Tep pdf = new Tep(1, "bien-ban.pdf", "", "Lan", null);
        when(tep.danhSach(7, "bien-ban", 1)).thenReturn(new DanhSach(1, false, List.of(pdf), true));
        KhachMoiCuocHop khach = taoLoiMoi(2, "DONG_Y", "HOAT_DONG");
        when(khachMoi.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(7))
                .thenReturn(List.of(khach));

        PhanPhoiHoSoRequest lenh = new PhanPhoiHoSoRequest(
                Set.of("kh-2"), false, true, Set.of(), 1, 0, Set.of("bien-ban"), false, false, true);
        PhanPhoiHoSoService.DotGui dot = phanPhoi.chuanBi(7, 1, lenh);
        assertEquals("https://emeeting.example.com/khach", dot.thu().getFirst().url());
    }

    private KhachMoiCuocHop taoLoiMoi(int id, String trangThaiMoi, String trangThaiTaiKhoan) {
        KhachMoi khach = new KhachMoi();
        khach.setHoTen("Bình");
        khach.setEmail("binh@example.com");
        khach.setTrangThai(trangThaiTaiKhoan);
        KhachMoiCuocHop loiMoi = new KhachMoiCuocHop();
        loiMoi.setKhachMoiCuocHopId(id);
        loiMoi.setTrangThaiMoi(trangThaiMoi);
        loiMoi.setKhachMoi(khach);
        return loiMoi;
    }
}
