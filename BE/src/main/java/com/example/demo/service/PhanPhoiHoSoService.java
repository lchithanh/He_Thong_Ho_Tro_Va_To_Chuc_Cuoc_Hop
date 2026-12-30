package com.example.demo.service;

import java.time.LocalDateTime;
import java.net.URI;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.PhanPhoiHoSoRequest;
import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.NguoiNhan;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TheoDoi;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TuyChon;
import com.example.demo.dto.response.TepPhatHanhResponses.DanhSach;
import com.example.demo.dto.response.TepPhatHanhResponses.Tep;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.KhachMoi;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

@Service
@RequiredArgsConstructor
public class PhanPhoiHoSoService {
    private final ChiaSeHoSoService chiaSe;
    private final CuocHopRepository cuocHop;
    private final KhachMoiCuocHopRepository khachMoi;
    private final PhongKhachService phongKhach;
    private final PhanCongXuLyKeHoachService phanCong;
    private final TepPhatHanhService tep;
    private final LienKetLoiMoiKhachService lienKet;
    private final ThongBaoService thongBao;
    private final ThanhVienCuocHopRepository thanhVien;
    private final EmailHoSoService email;
    private final DiemDanhPhanPhoiService diemDanh;
    private final BienBanCuocHopRepository bienBan;
    private final KetLuanCuocHopRepository ketLuan;
    private final CapNhatHoSoRealtime realtime;

    // Dùng chung thông tin của phiên bản hiện hành khi xét từng người nhận.
    private record ThongTinPhanPhoi(
            int phienBanBienBan,
            int phienBanKetLuan,
            Set<String> vanBanCoPdf,
            Set<Integer> daNhanBienBan,
            Set<Integer> daNhanKetLuan) {
    }

    // Địa chỉ email chỉ dùng ở máy chủ. Trình duyệt chỉ nhận mã, tên và quyền nhận tệp.
    private record DiaChi(NguoiNhan muc, Integer idNoiBo, String email, KhachMoiCuocHop khach) {}
    private record Nguon(CuocHop hop, TuyChon tuyChon, List<DiaChi> danhSachDiaChi,
                         BienBanCuocHop bienBan, KetLuanCuocHop ketLuan) {}
    public record Thu(String ma, String ten, String email, String url, boolean khach) {}
    public record DotGui(int id, String tieuDe, int soThongBao, List<Thu> thu, byte[] zip, String dot, String vanBan) {}

    @Transactional(readOnly = true)
    public TuyChon xem(int id, int nguoiGui) {
        return layNguon(id, nguoiGui).tuyChon();
    }

    private Nguon layNguon(int cuocHopId, int nguoiGuiId) {
        HoSo hoSo = chiaSe.kiemTraQuyen(cuocHopId, nguoiGuiId);
        CuocHop hop = cuocHop.findById(cuocHopId).orElseThrow();
        int banBienBan = ChiaSeHoSoService.hienHanh(hoSo.bienBan()) ? hoSo.bienBan().hieuLuc().phienBan() : 0;
        int banKetLuan = ChiaSeHoSoService.hienHanh(hoSo.ketLuan()) ? hoSo.ketLuan().hieuLuc().phienBan() : 0;
        if (banBienBan == 0 && banKetLuan == 0) {
            throw loi("Chưa có văn bản còn hiệu lực.");
        }

        BienBanCuocHop bienBanHop = banBienBan == 0 ? null : bienBan.findByCuocHop_CuocHopId(cuocHopId).orElseThrow();
        KetLuanCuocHop ketLuanHop = banKetLuan == 0 ? null : ketLuan.findByCuocHop_CuocHopId(cuocHopId).orElseThrow();
        String lichSuBienBan = bienBanHop == null ? null : bienBanHop.getLichSuSauPhatHanh();
        String lichSuKetLuan = ketLuanHop == null ? null : ketLuanHop.getLichSuSauPhatHanh();

        Set<String> vanBanCoPdf = new HashSet<>();
        if (coPdf(cuocHopId, nguoiGuiId, "bien-ban", banBienBan)) vanBanCoPdf.add("bien-ban");
        if (coPdf(cuocHopId, nguoiGuiId, "ket-luan", banKetLuan)) vanBanCoPdf.add("ket-luan");

        ThongTinPhanPhoi thongTin = new ThongTinPhanPhoi(
                banBienBan, banKetLuan, vanBanCoPdf,
                LichSuVanBanPhatHanh.nguoiNhan(lichSuBienBan),
                LichSuVanBanPhatHanh.nguoiNhan(lichSuKetLuan));

        List<DiaChi> danhSachDiaChi = layDanhSachDiaChi(hop, nguoiGuiId, thongTin);
        List<NguoiNhan> danhSachNguoiNhan = new ArrayList<>();
        for (DiaChi diaChi : danhSachDiaChi) {
            danhSachNguoiNhan.add(diaChi.muc());
        }

        String web = layUrlCongKhai();
        String link = web.isEmpty() ? "" : web + "/#/lam-viec/ho-so-sau-hop?cuocHop=" + cuocHopId;
        String congKhach = web.isEmpty() ? "" : web + "/khach";
        Map<String, TheoDoi> theoDoi = Map.of(
                "bien-ban", LichSuVanBanPhatHanh.theoDoi(lichSuBienBan),
                "ket-luan", LichSuVanBanPhatHanh.theoDoi(lichSuKetLuan));
        TuyChon tuyChon = new TuyChon(
                danhSachNguoiNhan, banBienBan, banKetLuan, email.loiCauHinh(),
                link, congKhach, layMaThanhVienCoMat(cuocHopId), theoDoi, vanBanCoPdf);
        return new Nguon(hop, tuyChon, danhSachDiaChi, bienBanHop, ketLuanHop);
    }

    // Thiếu URL công khai chỉ ảnh hưởng tùy chọn gửi liên kết, không ảnh hưởng cấp quyền.
    private String layUrlCongKhai() {
        try {
            String web = lienKet.diaChiWeb();
            if (web == null || web.isBlank()) return "";
            URI uri = URI.create(web);
            String host = uri.getHost();
            if (host == null || !"https".equalsIgnoreCase(uri.getScheme())) return "";
            if ("localhost".equalsIgnoreCase(host) || host.startsWith("127.") || "[::1]".equals(host)) return "";
            return web;
        } catch (ResponseStatusException ex) {
            if (ex.getStatusCode().value() != 503) throw ex;
            return "";
        }
    }

    private List<DiaChi> layDanhSachDiaChi(CuocHop hop, int nguoiGuiId, ThongTinPhanPhoi thongTin) {
        List<DiaChi> danhSach = layThanhVienNoiBo(hop, nguoiGuiId, thongTin);
        danhSach.addAll(layKhachMoiNgoai(hop, thongTin));

        List<DiaChi> ketQua = new ArrayList<>();
        Set<String> maDaThem = new HashSet<>();
        for (DiaChi diaChi : danhSach) {
            String ma = diaChi.muc().ma();
            if (maDaThem.add(ma)) {
                ketQua.add(diaChi);
            } else {
                // Nếu trùng mã, cập nhật địa chỉ tại vị trí cũ để giữ thứ tự hiển thị.
                DiaChi diaChiCu = timNguoiNhan(ketQua, ma);
                ketQua.set(ketQua.indexOf(diaChiCu), diaChi);
            }
        }
        return ketQua;
    }

    private DiaChi timNguoiNhan(List<DiaChi> danhSach, String maNguoiNhan) {
        // So sánh cả tiền tố vì thành viên tv-2 và khách kh-2 có thể trùng ID.
        for (DiaChi diaChi : danhSach) {
            if (diaChi.muc().ma().equals(maNguoiNhan)) {
                return diaChi;
            }
        }
        return null;
    }

    private List<DiaChi> layThanhVienNoiBo(CuocHop hop, int nguoiGuiId, ThongTinPhanPhoi thongTin) {
        List<DiaChi> ketQua = new ArrayList<>();
        List<NguoiDung> thanhVienNoiBo = chiaSe.nguoiNhanNoiBo(hop.getCuocHopId(), nguoiGuiId);

        for (NguoiDung nguoiDung : thanhVienNoiBo) {
            Integer nguoiDungId = nguoiDung.getNguoiDungId();
            if (phanCong.quanLyHoSo(hop, nguoiDungId)) continue;

            Set<String> vanBanDaCap = new HashSet<>();
            if (thongTin.daNhanBienBan().contains(nguoiDungId)) vanBanDaCap.add("bien-ban");
            if (thongTin.daNhanKetLuan().contains(nguoiDungId)) vanBanDaCap.add("ket-luan");

            String diaChiEmail = nguoiDung.getEmail();
            NguoiNhan nguoiNhan = new NguoiNhan(
                    "tv-" + nguoiDungId, nguoiDung.getHoTen(), false,
                    coEmail(diaChiEmail), thongTin.vanBanCoPdf(), vanBanDaCap);
            ketQua.add(new DiaChi(nguoiNhan, nguoiDungId, diaChiEmail, null));
        }
        return ketQua;
    }

    private List<DiaChi> layKhachMoiNgoai(CuocHop hop, ThongTinPhanPhoi thongTin) {
        List<DiaChi> ketQua = new ArrayList<>();
        // Khách ngoài chỉ nhận PDF chính thức.
        if (thongTin.vanBanCoPdf().isEmpty()) return ketQua;

        for (KhachMoiCuocHop loiMoi : khach(hop.getCuocHopId())) {
            if (!khachDuDieuKien(loiMoi)) continue;

            KhachMoi khachNgoai = loiMoi.getKhachMoi();
            String diaChiEmail = khachNgoai.getEmail();
            NguoiNhan nguoiNhan = new NguoiNhan(
                    "kh-" + loiMoi.getKhachMoiCuocHopId(), khachNgoai.getHoTen(), true,
                    coEmail(diaChiEmail), thongTin.vanBanCoPdf(), layVanBanKhachDaNhan(loiMoi, thongTin));
            ketQua.add(new DiaChi(nguoiNhan, null, diaChiEmail, loiMoi));
        }
        return ketQua;
    }

    private boolean khachDuDieuKien(KhachMoiCuocHop loiMoi) {
        KhachMoi khachNgoai = loiMoi.getKhachMoi();
        return khachNgoai != null
                && "DONG_Y".equals(loiMoi.getTrangThaiMoi())
                && "HOAT_DONG".equals(khachNgoai.getTrangThai());
    }

    private Set<String> layVanBanKhachDaNhan(KhachMoiCuocHop loiMoi, ThongTinPhanPhoi thongTin) {
        Set<String> vanBanDaCap = new HashSet<>();
        if (thongTin.vanBanCoPdf().contains("bien-ban")
                && phongKhach.duocNhanPdf(loiMoi, "bien-ban", thongTin.phienBanBienBan())) {
            vanBanDaCap.add("bien-ban");
        }
        if (thongTin.vanBanCoPdf().contains("ket-luan")
                && phongKhach.duocNhanPdf(loiMoi, "ket-luan", thongTin.phienBanKetLuan())) {
            vanBanDaCap.add("ket-luan");
        }
        return vanBanDaCap;
    }

    private Set<String> layMaThanhVienCoMat(int cuocHopId) {
        Set<String> daDu = new HashSet<>();
        for (ThanhVienCuocHop nguoi : thanhVien.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)) {
            if ("CO_MAT".equals(nguoi.getTrangThaiThamDu())) {
                daDu.add("tv-" + nguoi.getId().getNguoiDungId());
            }
        }
        return daDu;
    }

    private boolean coPdf(int id, int nguoiGui, String loai, int ban) {
        if (ban == 0) return false;
        DanhSach kho;
        try {
            kho = tep.danhSach(id, loai, nguoiGui);
        } catch (ResponseStatusException ex) {
            // Vẫn cho gửi liên kết nội bộ nếu người gửi không có quyền tải PDF.
            if (ex.getStatusCode().value() == 403) return false;
            throw ex;
        }
        if (kho.phienBan() != ban) return false;
        for (Tep file : kho.tep()) {
            if (file.phienBan() == ban) return true;
        }
        return false;
    }

    private boolean coEmail(String diaChi) {
        return diaChi != null && !diaChi.isBlank();
    }

    private List<KhachMoiCuocHop> khach(int id) {
        return khachMoi.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(id);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public DotGui chuanBi(int id, int nguoiGui, PhanPhoiHoSoRequest lenh) {
        // Đọc lại quyền và phiên bản khi xác nhận, không tin dữ liệu từ hộp thoại.
        cuocHop.findByIdForUpdate(id).orElseThrow(() -> loi("Không tìm thấy cuộc họp."));
        Nguon nguon = layNguon(id, nguoiGui);
        TuyChon mau = nguon.tuyChon();
        kiemTra(lenh, mau);
        Set<Integer> thanhVienNhan = new HashSet<>();
        List<Integer> noiBo = new ArrayList<>();
        List<Thu> thu = new ArrayList<>();
        for (String maNguoiNhan : lenh.nguoiNhan()) {
            DiaChi diaChi = timNguoiNhan(nguon.danhSachDiaChi(), maNguoiNhan);
            if (diaChi == null) throw loi("Danh sách đã thay đổi. Hãy mở lại hộp thoại.");
            NguoiNhan nguoiNhan = diaChi.muc();
            if (nguoiNhan.khach()) {
                for (String loai : lenh.vanBan()) {
                    int ban = "bien-ban".equals(loai) ? mau.banBienBan() : mau.banKetLuan();
                    phongKhach.capQuyenPdf(diaChi.khach(), loai, ban, lenh.thuHoi());
                }
            } else {
                thanhVienNhan.add(diaChi.idNoiBo());
            }
            if (lenh.thongBao() && !nguoiNhan.khach()) noiBo.add(diaChi.idNoiBo());
            if (lenh.email()) {
                String url = "";
                if (lenh.kemLienKet()) {
                    url = nguoiNhan.khach() ? mau.congKhach() : mau.lienKet();
                    if (!nguoiNhan.khach() && lenh.vanBan().size() == 1) {
                        url += "&tab=" + lenh.vanBan().iterator().next();
                    }
                }
                thu.add(new Thu(maNguoiNhan, nguoiNhan.ten(), diaChi.email(), url, nguoiNhan.khach()));
            }
        }

        String dot = lenh.email() ? UUID.randomUUID().toString() : null;
        capNhatQuyen(nguon, lenh, thanhVienNhan, dot);
        realtime.baoCuocHop(nguon.hop(), nguoiGui);
        byte[] zip = taoZip(nguon.hop(), nguoiGui, lenh);
        List<String> ten = new ArrayList<>();
        for (String loai : List.of("bien-ban", "ket-luan")) {
            if (!lenh.vanBan().contains(loai)) continue;
            boolean bb = "bien-ban".equals(loai);
            String vb = bb ? "Biên bản v" + mau.banBienBan() : "Kết luận v" + mau.banKetLuan();
            ten.add(vb);
            if (!noiBo.isEmpty()) {
                thongBao.guiTheoId(nguon.hop(), nguoiGui, bb ? "CAP_BIEN_BAN" : "CAP_KET_LUAN",
                        "Bạn được cấp " + vb, "Bạn được cấp " + vb + " của cuộc họp "
                                + nguon.hop().getTieuDe() + ".", noiBo);
            }
        }
        return new DotGui(id, nguon.hop().getTieuDe(), noiBo.size() * ten.size(), thu, zip, dot, String.join(", ", ten));
    }

    @Transactional
    public void ghiEmail(DotGui dot, Map<String, Boolean> ketQua) {
        if (ketQua.isEmpty()) return;
        cuocHop.findByIdForUpdate(dot.id()).orElseThrow();
        bienBan.findByCuocHop_CuocHopId(dot.id()).ifPresent(b -> b.setLichSuSauPhatHanh(
                LichSuVanBanPhatHanh.ghiEmail(b.getLichSuSauPhatHanh(), dot.dot(), ketQua)));
        ketLuan.findByCuocHop_CuocHopId(dot.id()).ifPresent(k -> k.setLichSuSauPhatHanh(
                LichSuVanBanPhatHanh.ghiEmail(k.getLichSuSauPhatHanh(), dot.dot(), ketQua)));
    }

    private void capNhatQuyen(Nguon nguon, PhanPhoiHoSoRequest lenh, Set<Integer> ids, String dot) {
        String ngay = lenh.guiLai() ? null : LocalDateTime.now().toString();
        // Hồ sơ cũ có thể chưa lưu mốc phát hành đầu tiên.
        if (lenh.vanBan().contains("bien-ban")) {
            BienBanCuocHop bb = nguon.bienBan();
            String lichSu = LichSuVanBanPhatHanh.ghiPhatHanhLanDau(bb.getLichSuSauPhatHanh(),
                    bb.getTieuDe(), bb.getNoiDungChinhThuc(), bb.getNgayPhatHanh(), null, null);
            bb.setLichSuSauPhatHanh(LichSuVanBanPhatHanh.capNhatQuyen(
                    lichSu, lenh.banBienBan(), ids, lenh.thuHoi(), lenh.nguoiNhan(), dot, ngay));
        }
        if (lenh.vanBan().contains("ket-luan")) {
            KetLuanCuocHop kl = nguon.ketLuan();
            String lichSu = LichSuVanBanPhatHanh.ghiPhatHanhLanDau(kl.getLichSuSauPhatHanh(),
                    kl.getTieuDe(), kl.getNoiDung(), kl.getNgayPhatHanh(), null, null);
            kl.setLichSuSauPhatHanh(LichSuVanBanPhatHanh.capNhatQuyen(
                    lichSu, lenh.banKetLuan(), ids, lenh.thuHoi(), lenh.nguoiNhan(), dot, ngay));
        }
    }

    static void kiemTra(PhanPhoiHoSoRequest lenh, TuyChon mau) {
        if (lenh == null || lenh.nguoiNhan() == null || lenh.nguoiNhan().isEmpty()) throw loi("Hãy chọn người nhận.");
        Set<String> coSan = new HashSet<>();
        if (mau.banBienBan() > 0) coSan.add("bien-ban");
        if (mau.banKetLuan() > 0) coSan.add("ket-luan");
        if (lenh.vanBan() == null || lenh.vanBan().isEmpty() || !coSan.containsAll(lenh.vanBan())) {
            throw loi("Chọn văn bản còn hiệu lực.");
        }
        if (lenh.thuHoi() && (lenh.email() || lenh.thongBao())) throw loi("Không gửi kèm khi thu hồi.");
        if (lenh.tep() == null || (!lenh.email() && !lenh.tep().isEmpty())) throw loi("ZIP chỉ gửi qua email.");
        if (!lenh.vanBan().containsAll(lenh.tep())) throw loi("ZIP chỉ gồm văn bản đang cấp.");
        if (lenh.email() && !mau.loiEmail().isEmpty()) throw loi(mau.loiEmail());
        if (lenh.kemLienKet()) {
            if (!lenh.email()) throw loi("Liên kết chỉ gửi qua email.");
            if (mau.lienKet().isBlank() || mau.congKhach().isBlank()) {
                throw loi("Cần URL HTTPS công khai để gửi liên kết qua email.");
            }
        }
        if (lenh.banBienBan() != mau.banBienBan() || lenh.banKetLuan() != mau.banKetLuan()) {
            throw loi("Phiên bản đã thay đổi. Hãy mở lại hộp thoại.");
        }
        int dem = 0;
        for (NguoiNhan n : mau.danhSach()) {
            if (!lenh.nguoiNhan().contains(n.ma())) continue;
            dem++;
            if (lenh.guiLai() && (!lenh.email() || lenh.thuHoi() || !n.daCap().containsAll(lenh.vanBan()))) {
                throw loi("Không thể gửi lại khi quyền đã thay đổi.");
            }
            if (lenh.thuHoi() && !n.daCap().containsAll(lenh.vanBan())) throw loi("Quyền đã thay đổi.");
            if (n.khach() && !n.tep().containsAll(lenh.vanBan())) throw loi("Khách chỉ nhận PDF chính thức.");
            if (lenh.email() && !n.coEmail()) throw loi("Thiếu email của " + n.ten());
            if (!n.tep().containsAll(lenh.tep())) throw loi(n.ten() + " không có quyền nhận tệp đã chọn.");
        }
        if (dem != lenh.nguoiNhan().size()) throw loi("Người nhận không hợp lệ. Hãy mở lại hộp thoại.");
    }

    private byte[] taoZip(CuocHop hop, int nguoiGui, PhanPhoiHoSoRequest lenh) {
        if (lenh.tep().isEmpty()) return null;
        int id = hop.getCuocHopId();
        Map<String, byte[]> ds = new LinkedHashMap<>();
        if (lenh.tep().contains("bien-ban")) {
            ds.put("BienBan-v" + lenh.banBienBan() + ".pdf", tep.tai(id, "bien-ban", nguoiGui, lenh.banBienBan()));
        }
        if (lenh.tep().contains("ket-luan")) {
            ds.put("KetLuan-v" + lenh.banKetLuan() + ".pdf", tep.tai(id, "ket-luan", nguoiGui, lenh.banKetLuan()));
        }
        ds.put("DanhSachDiemDanh.xlsx", diemDanh.taoExcel(id, hop.getTieuDe()));
        return TepPhanPhoi.nen(ds);
    }

    private static ResponseStatusException loi(String noiDung) {
        return new ResponseStatusException(HttpStatus.CONFLICT, noiDung);
    }
}
