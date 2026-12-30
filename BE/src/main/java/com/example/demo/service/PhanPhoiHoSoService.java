package com.example.demo.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.PhanPhoiHoSoRequest;
import com.example.demo.dto.response.TepPhatHanhResponses.DanhSach;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.NguoiNhan;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TuyChon;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

@Service
@RequiredArgsConstructor
public class PhanPhoiHoSoService {
    private final ChiaSeHoSoService chiaSe;
    private final CuocHopRepository cuocHop;
    private final ThanhVienCuocHopRepository thanhVien;
    private final KhachMoiCuocHopRepository khachMoi;
    private final PhongKhachService phongKhach;
    private final PhanCongXuLyKeHoachService phanCong;
    private final TepPhatHanhService tep;
    private final LienKetLoiMoiKhachService lienKet;
    private final ThongBaoService thongBao;
    private final EmailHoSoService email;

    // Địa chỉ email chỉ dùng ở máy chủ. Trình duyệt chỉ nhận mã, tên và quyền nhận tệp.
    private record DiaChi(NguoiNhan muc, Integer idNoiBo, String email) {}
    private record Nguon(CuocHop hop, TuyChon tuyChon, Map<String, DiaChi> diaChi) {}
    public record Thu(String ten, String email, String url, boolean khach) {}
    public record DotGui(int id, String tieuDe, int soThongBao, List<Thu> thu, byte[] zip) {}

    @Transactional(readOnly = true)
    public TuyChon xem(int id, int nguoiGui) {
        return layNguon(id, nguoiGui).tuyChon();
    }

    private Nguon layNguon(int id, int nguoiGui) {
        var hoSo = chiaSe.kiemTraQuyen(id, nguoiGui);
        CuocHop hop = cuocHop.findById(id).orElseThrow();
        int banBienBan = hoSo.bienBan().hieuLuc().phienBan();
        int banKetLuan = hoSo.ketLuan().hieuLuc().phienBan();
        Map<String, DiaChi> ds = new LinkedHashMap<>();
        Set<String> pdf = new HashSet<>();
        if (coPdf(id, nguoiGui, "bien-ban", banBienBan)) pdf.add("bien-ban");
        if (coPdf(id, nguoiGui, "ket-luan", banKetLuan)) pdf.add("ket-luan");

        themNoiBo(id, nguoiGui, hop, pdf, ds);
        themKhach(id, banBienBan, banKetLuan, pdf, ds);

        List<NguoiNhan> danhSach = new ArrayList<>();
        for (DiaChi diaChi : ds.values()) danhSach.add(diaChi.muc());
        String web = lienKet.diaChiWeb();
        String link = web + "/#/cuoc-hop/" + id + "/luu-tru?tu=ho-so-sau-hop";
        TuyChon tuyChon = new TuyChon(danhSach, banBienBan, banKetLuan, email.loiCauHinh(web), link, web + "/khach");
        return new Nguon(hop, tuyChon, ds);
    }

    private void themNoiBo(int id, int nguoiGui, CuocHop hop,
            Set<String> pdf, Map<String, DiaChi> ds) {
        for (NguoiDung nguoiDung : chiaSe.nguoiNhanNoiBo(id, nguoiGui)) {
            Integer ma = nguoiDung.getNguoiDungId();
            Set<String> quyen = new HashSet<>(pdf);
            if (ThaoTacCuocHop.laNguoiChuTri(hop, ma) || phanCong.laThuKyThamGia(id, ma)) {
                quyen.add("diem-danh");
            }
            NguoiNhan muc = new NguoiNhan("tv-" + ma, nguoiDung.getHoTen(), false, coEmail(nguoiDung.getEmail()), quyen);
            ds.put(muc.ma(), new DiaChi(muc, ma, nguoiDung.getEmail()));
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
            if (quyen.isEmpty()) continue;
            NguoiNhan muc = new NguoiNhan("kh-" + moi.getKhachMoiCuocHopId(),
                    khachMoiNgoai.getHoTen(), true, coEmail(khachMoiNgoai.getEmail()), quyen);
            ds.put(muc.ma(), new DiaChi(muc, null, khachMoiNgoai.getEmail()));
        }
    }

    private boolean coPdf(int id, int nguoiGui, String loai, int ban) {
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

    @Transactional
    public DotGui chuanBi(int id, int nguoiGui, PhanPhoiHoSoRequest lenh) {
        // Đọc lại quyền và phiên bản khi xác nhận, không tin dữ liệu từ hộp thoại.
        Nguon nguon = layNguon(id, nguoiGui);
        TuyChon mau = nguon.tuyChon();
        kiemTra(lenh, mau);
        List<Integer> noiBo = new ArrayList<>();
        List<Thu> thu = new ArrayList<>();
        for (String ma : lenh.nguoiNhan()) {
            DiaChi diaChi = nguon.diaChi().get(ma);
            if (diaChi == null) throw loi("Danh sách đã thay đổi. Hãy mở lại hộp thoại.");
            NguoiNhan n = diaChi.muc();
            if (lenh.thongBao() && !n.khach()) noiBo.add(diaChi.idNoiBo());
            if (lenh.email()) {
                String url = n.khach() ? mau.congKhach() : mau.lienKet();
                thu.add(new Thu(n.ten(), diaChi.email(), url, n.khach()));
            }
        }

        byte[] zip = taoZip(nguon.hop(), nguoiGui, lenh);
        if (!noiBo.isEmpty()) {
            thongBao.guiTheoId(nguon.hop(), nguoiGui, "HO_SO_SAU_HOP", "Hồ sơ cuộc họp #" + id,
                    "Mở hồ sơ để xem biên bản và kết luận đã phát hành.", noiBo);
        }
        return new DotGui(id, nguon.hop().getTieuDe(), noiBo.size(), thu, zip);
    }

    static void kiemTra(PhanPhoiHoSoRequest lenh, TuyChon mau) {
        if (lenh.nguoiNhan() == null || lenh.nguoiNhan().isEmpty()) throw loi("Hãy chọn người nhận.");
        if (!lenh.email() && !lenh.thongBao()) throw loi("Hãy chọn cách gửi.");
        if (lenh.tep() == null || (!lenh.email() && !lenh.tep().isEmpty())) throw loi("ZIP chỉ gửi qua email.");
        if (lenh.email() && !mau.loiEmail().isEmpty()) throw loi(mau.loiEmail());
        if (lenh.banBienBan() != mau.banBienBan() || lenh.banKetLuan() != mau.banKetLuan()) {
            throw loi("Phiên bản đã thay đổi. Hãy mở lại hộp thoại.");
        }
        int dem = 0;
        for (NguoiNhan n : mau.danhSach()) {
            if (!lenh.nguoiNhan().contains(n.ma())) continue;
            dem++;
            if (n.khach() && !lenh.email()) throw loi("Khách mời chỉ nhận qua email.");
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
        if (lenh.tep().contains("diem-danh")) {
            ds.put("DanhSachDiemDanh.xlsx", excel(hop));
        }
        return TepPhanPhoi.nen(ds);
    }

    private byte[] excel(CuocHop hop) {
        int id = hop.getCuocHopId();
        List<TepPhanPhoi.Dong> ds = new ArrayList<>();
        for (ThanhVienCuocHop tv : thanhVien.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(id)) {
            if (!ThanhVienCuocHopService.coLoiMoiHopLe(tv)) continue;
            ds.add(new TepPhanPhoi.Dong(tv.getNguoiDung().getHoTen(), "Nội bộ", tv.getTrangThaiThamDu()));
        }
        for (KhachMoiCuocHop khachMoiNgoai : khach(id)) {
            if (khachMoiNgoai.getKhachMoi() == null || "TU_CHOI".equals(khachMoiNgoai.getTrangThaiMoi()) || "DA_HUY".equals(khachMoiNgoai.getTrangThaiMoi())) continue;
            ds.add(new TepPhanPhoi.Dong(khachMoiNgoai.getKhachMoi().getHoTen(), "Khách mời", khachMoiNgoai.getTrangThaiThamDu()));
        }
        return TepPhanPhoi.excel(hop.getTieuDe(), ds);
    }

    private static ResponseStatusException loi(String noiDung) {
        return new ResponseStatusException(HttpStatus.CONFLICT, noiDung);
    }
}
