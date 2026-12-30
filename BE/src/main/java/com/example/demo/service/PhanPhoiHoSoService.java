package com.example.demo.service;

import com.example.demo.repository.ThanhVienCuocHopRepository;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.PhanPhoiHoSoRequest;
import com.example.demo.dto.response.TepPhatHanhResponses.DanhSach;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.NguoiNhan;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TuyChon;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;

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

    // Địa chỉ email chỉ dùng ở máy chủ. Trình duyệt chỉ nhận mã, tên và quyền nhận tệp.
    private record DiaChi(NguoiNhan muc, Integer idNoiBo, String email, KhachMoiCuocHop khach) {}
    private record Nguon(CuocHop hop, TuyChon tuyChon, Map<String, DiaChi> diaChi,
                         BienBanCuocHop bienBan, KetLuanCuocHop ketLuan) {}
    public record Thu(String ma, String ten, String email, String url, boolean khach) {}
    public record DotGui(int id, String tieuDe, int soThongBao, List<Thu> thu, byte[] zip, String dot, String vanBan) {}

    @Transactional(readOnly = true)
    public TuyChon xem(int id, int nguoiGui) {
        return layNguon(id, nguoiGui).tuyChon();
    }

    private Nguon layNguon(int id, int nguoiGui) {
        var hoSo = chiaSe.kiemTraQuyen(id, nguoiGui);
        CuocHop hop = cuocHop.findById(id).orElseThrow();
        int banBienBan = ChiaSeHoSoService.hienHanh(hoSo.bienBan()) ? hoSo.bienBan().hieuLuc().phienBan() : 0;
        int banKetLuan = ChiaSeHoSoService.hienHanh(hoSo.ketLuan()) ? hoSo.ketLuan().hieuLuc().phienBan() : 0;
        if (banBienBan == 0 && banKetLuan == 0) throw loi("Chưa có văn bản còn hiệu lực.");
        BienBanCuocHop bb = banBienBan == 0 ? null : bienBan.findByCuocHop_CuocHopId(id).orElseThrow();
        KetLuanCuocHop kl = banKetLuan == 0 ? null : ketLuan.findByCuocHop_CuocHopId(id).orElseThrow();
        Map<String, DiaChi> ds = new LinkedHashMap<>();
        Set<String> pdf = new HashSet<>();
        if (coPdf(id, nguoiGui, "bien-ban", banBienBan)) pdf.add("bien-ban");
        if (coPdf(id, nguoiGui, "ket-luan", banKetLuan)) pdf.add("ket-luan");

        themNoiBo(id, nguoiGui, hop, pdf, ds,
                bb == null ? Set.of() : LichSuVanBanPhatHanh.nguoiNhan(bb.getLichSuSauPhatHanh()),
                kl == null ? Set.of() : LichSuVanBanPhatHanh.nguoiNhan(kl.getLichSuSauPhatHanh()));
        themKhach(id, banBienBan, banKetLuan, pdf, ds);

        List<NguoiNhan> danhSach = new ArrayList<>();
        for (DiaChi diaChi : ds.values()) danhSach.add(diaChi.muc());
        String web = lienKet.diaChiWeb();
        String link = web + "/#/lam-viec/ho-so-sau-hop?cuocHop=" + id;
        Set<String> daDu = new HashSet<>();
        for (var tv : thanhVien.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(id)) {
            if ("CO_MAT".equals(tv.getTrangThaiThamDu())) daDu.add("tv-" + tv.getId().getNguoiDungId());
        }
        var theoDoi = Map.of(
                "bien-ban", LichSuVanBanPhatHanh.theoDoi(bb == null ? null : bb.getLichSuSauPhatHanh()),
                "ket-luan", LichSuVanBanPhatHanh.theoDoi(kl == null ? null : kl.getLichSuSauPhatHanh()));
        TuyChon tuyChon = new TuyChon(danhSach, banBienBan, banKetLuan, email.loiCauHinh(web),
                link, web + "/khach", daDu, theoDoi, pdf);
        return new Nguon(hop, tuyChon, ds, bb, kl);
    }

    private void themNoiBo(int id, int nguoiGui, CuocHop hop,
            Set<String> pdf, Map<String, DiaChi> ds, Set<Integer> nhanBienBan, Set<Integer> nhanKetLuan) {
        for (NguoiDung nguoiDung : chiaSe.nguoiNhanNoiBo(id, nguoiGui)) {
            Integer ma = nguoiDung.getNguoiDungId();
            if (phanCong.quanLyHoSo(hop, ma)) continue;
            Set<String> daCap = new HashSet<>();
            if (nhanBienBan.contains(ma)) daCap.add("bien-ban");
            if (nhanKetLuan.contains(ma)) daCap.add("ket-luan");
            NguoiNhan muc = new NguoiNhan("tv-" + ma, nguoiDung.getHoTen(), false,
                    coEmail(nguoiDung.getEmail()), pdf, daCap);
            ds.put(muc.ma(), new DiaChi(muc, ma, nguoiDung.getEmail(), null));
        }
    }

    private void themKhach(int id, int banBienBan, int banKetLuan,
            Set<String> pdf, Map<String, DiaChi> ds) {
        for (KhachMoiCuocHop moi : khach(id)) {
            var khachMoiNgoai = moi.getKhachMoi();
            if (khachMoiNgoai == null || !"DONG_Y".equals(moi.getTrangThaiMoi())
                    || !"HOAT_DONG".equals(khachMoiNgoai.getTrangThai())) continue;
            Set<String> quyen = new HashSet<>();
            if (pdf.contains("bien-ban") && phongKhach.duocNhanPdf(moi, "bien-ban", banBienBan)) quyen.add("bien-ban");
            if (pdf.contains("ket-luan") && phongKhach.duocNhanPdf(moi, "ket-luan", banKetLuan)) quyen.add("ket-luan");
            if (pdf.isEmpty()) continue;
            NguoiNhan muc = new NguoiNhan("kh-" + moi.getKhachMoiCuocHopId(),
                    khachMoiNgoai.getHoTen(), true, coEmail(khachMoiNgoai.getEmail()), pdf, quyen);
            ds.put(muc.ma(), new DiaChi(muc, null, khachMoiNgoai.getEmail(), moi));
        }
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
        for (var file : kho.tep()) {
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
        for (String ma : lenh.nguoiNhan()) {
            DiaChi diaChi = nguon.diaChi().get(ma);
            if (diaChi == null) throw loi("Danh sách đã thay đổi. Hãy mở lại hộp thoại.");
            NguoiNhan n = diaChi.muc();
            if (n.khach()) {
                for (String loai : lenh.vanBan()) {
                    int ban = "bien-ban".equals(loai) ? mau.banBienBan() : mau.banKetLuan();
                    phongKhach.capQuyenPdf(diaChi.khach(), loai, ban, lenh.thuHoi());
                }
            } else {
                thanhVienNhan.add(diaChi.idNoiBo());
            }
            if (lenh.thongBao() && !n.khach()) noiBo.add(diaChi.idNoiBo());
            if (lenh.email()) {
                String url = n.khach() ? mau.congKhach() : mau.lienKet();
                if (!n.khach() && lenh.vanBan().size() == 1) url += "&tab=" + lenh.vanBan().iterator().next();
                thu.add(new Thu(ma, n.ten(), diaChi.email(), url, n.khach()));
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
