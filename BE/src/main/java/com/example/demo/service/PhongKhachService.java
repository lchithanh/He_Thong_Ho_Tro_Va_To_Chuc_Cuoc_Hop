package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import java.time.LocalDateTime;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PhongKhachService {
    private final CuocHopRepository hops;
    private final KhachMoiCuocHopRepository guests;
    private final KhachNgoaiCuocHopService moi;
    private final PhanCongXuLyKeHoachService phanCong;
    private final NguoiDungHienTaiService nguoi;
    private final CuocHopService dieuHanh;
    private final CapNhatHoSoRealtime realtime;
    private final TepPhatHanhService tep;
    private final ObjectMapper json;
    private final jakarta.persistence.EntityManager em;

    public record Lenh(String ma, String noiDung, String loai, Integer ban, String yeuCau) {
    }

    public record GopY(String luc, String noiDung) {
    }

    public static class DuLieu {
        public String diemDanh, phatBieu;
        public Integer lich;
        public List<GopY> yKien = new ArrayList<>();
        public Map<String, Integer> pdf = new HashMap<>();
    }

    public record Phong(
            String giaiDoan,
            LocalDateTime batDau,
            LocalDateTime ketThuc,
            String thamDu,
            LocalDateTime lucDiemDanh,
            boolean choDiemDanh,
            boolean choGopY,
            String diemDanh,
            String phatBieu,
            List<GopY> yKien,
            Map<String, Integer> pdf) {
    }

    public record Dong(
            int id,
            String ten,
            String diemDanh,
            String phatBieu,
            List<GopY> yKien,
            Integer daChiaSe) {
    }

    public record QuanLy(boolean thuKy, boolean chuTri, List<Dong> ds) {
    }

    static String giaiDoan(CuocHop h) {
        if ("DA_HUY".equals(h.getTrangThai()))
            return "DA_HUY";
        if (ThaoTacCuocHop.daKetThuc(h))
            return "KET_THUC";
        return ThaoTacCuocHop.dangDienRa(h) ? "DANG_HOP" : "SAP_HOP";
    }

    static boolean duocNoi(boolean dangHop, String loai, String thamDu) {
        return dangHop
                && ("THONG_THUONG".equals(loai) || "BAT_BUOC".equals(loai))
                && "CO_MAT".equals(thamDu);
    }

    private static ResponseStatusException cam() {
        return new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Bạn không có quyền thực hiện thao tác này.");
    }

    private static ResponseStatusException loi() {
        return new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Trạng thái đã thay đổi hoặc yêu cầu không còn hợp lệ. Vui lòng kiểm tra lại.");
    }

    private boolean thamGia(KhachMoiCuocHop k) {
        return "DONG_Y".equals(k.getTrangThaiMoi())
                && "HOAT_DONG".equals(k.getKhachMoi().getTrangThai())
                && !"DA_HUY".equals(k.getCuocHop().getTrangThai());
    }

    private DuLieu doc(KhachMoiCuocHop k) {
        var d = k.getTuongTacKhach() == null
                ? new DuLieu()
                : json.readValue(k.getTuongTacKhach(), DuLieu.class);
        var l = ThaoTacCuocHop.lichHienHanh(k.getCuocHop());
        Integer id = l == null ? null : l.getLichHopId();
        if (!Objects.equals(id, d.lich) || "CO_MAT".equals(k.getTrangThaiThamDu()))
            d.diemDanh = null;
        d.lich = id;
        return d;
    }

    private void luu(KhachMoiCuocHop k, DuLieu d) {
        k.setTuongTacKhach(json.writeValueAsString(d));
        realtime.baoCuocHop(k.getCuocHop(), null);
    }

    private boolean choDiemDanh(KhachMoiCuocHop k) {
        var h = k.getCuocHop();
        return thamGia(k)
                && !"CO_MAT".equals(k.getTrangThaiThamDu())
                &&
                (ThaoTacCuocHop.dangDienRa(h)
                        || (ThaoTacCuocHop.coTheLapLich(h)
                                && ThaoTacCuocHop.coLichDaXacNhan(h)
                                && DieuKienBatDauService
                                        .trongGioDiemDanhTruocHop(
                                                ThaoTacCuocHop.lichHienHanh(h),
                                                LocalDateTime.now())));
    }

    private boolean choNoi(KhachMoiCuocHop k) {
        return thamGia(k)
                && duocNoi(
                        ThaoTacCuocHop.dangDienRa(k.getCuocHop()),
                        k.getLoaiKhach(),
                        k.getTrangThaiThamDu());
    }

    public Phong xem(String ma) {
        var k = moi.timLoiMoi(ma);
        var h = k.getCuocHop();
        var d = thamGia(k) ? doc(k) : new DuLieu();
        Map<String, Integer> pdf = new HashMap<>();
        if (ThaoTacCuocHop.daKetThuc(h))
            d.pdf.forEach((loai, v) -> {
                try {
                    if (tep.banPdfHienHanh(h, loai, null) == v)
                        pdf.put(loai, v);
                } catch (ResponseStatusException ex) {
                    if (ex.getStatusCode().value() != 404)
                        throw ex;
                }
            });
        return new Phong(
                giaiDoan(h),
                h.getThoiGianBatDauThucTe(),
                h.getThoiGianKetThucThucTe(),
                k.getTrangThaiThamDu(),
                k.getThoiGianDiemDanh(),
                choDiemDanh(k),
                choNoi(k),
                d.diemDanh,
                d.phatBieu,
                d.yKien,
                pdf);
    }

    public byte[] tai(String ma, String loai, int v) {
        var k = moi.timLoiMoi(ma);
        if (!thamGia(k)
                || !ThaoTacCuocHop.daKetThuc(k.getCuocHop())
                || !Objects.equals(doc(k).pdf.get(loai), v))
            throw cam();
        return tep.taiChoKhach(k.getCuocHop(), loai, v);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void gui(String ma, Lenh l) {
        var k = moi.timLoiMoi(ma);
        var h = hops
                .findByIdForUpdate(k.getCuocHop().getCuocHopId())
                .orElseThrow(PhongKhachService::loi);
        em.refresh(h);
        em.refresh(k);
        moi.timLoiMoi(ma);
        if (!thamGia(k) || l.ma() == null)
            throw cam();
        var d = doc(k);
        if ("DIEM_DANH".equals(l.ma())) {
            if (!choDiemDanh(k) || cho(d.diemDanh))
                throw loi();
            d.diemDanh = LocalDateTime.now().toString();
        } else {
            if (!choNoi(k))
                throw cam();
            switch (l.ma()) {
            case "PHAT_BIEU" -> {
                if (cho(d.phatBieu) || "MOI_NOI".equals(d.phatBieu))
                    throw loi();
                d.phatBieu = LocalDateTime.now().toString();
            }
            case "RUT" -> {
                if (!cho(d.phatBieu) && !"MOI_NOI".equals(d.phatBieu))
                    throw loi();
                d.phatBieu = null;
            }
            case "Y_KIEN" -> {
                String text = l.noiDung() == null ? "" : l.noiDung().strip();
                if (text.isEmpty() || text.length() > 1000 || d.yKien.size() >= 50)
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Mỗi ý kiến từ 1 đến 1.000 ký tự, tối đa 50 ý kiến.");
                d.yKien.add(new GopY(LocalDateTime.now().toString(), text));
            }
            default -> throw loi();
            }
        }
        luu(k, d);
    }

    static boolean cho(String s) {
        return s != null && s.contains("T") && Character.isDigit(s.charAt(0));
    }

    public QuanLy quanLy(int hop, int nd, String loai, Integer ban) {
        nguoi.layTaiKhoanHoatDong(nd);
        var h = hops.findById(hop).orElseThrow(PhongKhachService::loi);
        boolean tk = phanCong.laThuKyToChuc(h, nd), ct = ThaoTacCuocHop.laNguoiChuTri(h, nd);
        if (loai != null) {
            if (!ThaoTacCuocHop.daKetThuc(h)
                    || !Objects.equals(tep.banPdfHienHanh(h, loai, nd), ban))
                throw loi();
        } else if (!tk && !ct)
            throw cam();
        var ds = guests
                .findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(hop)
                .stream()
                .filter(this::thamGia)
                .map(k -> {
                    var d = doc(k);
                    return new Dong(
                            k.getKhachMoiCuocHopId(),
                            k.getKhachMoi().getHoTen(),
                            loai == null && choDiemDanh(k) ? d.diemDanh : null,
                            loai == null && choNoi(k) ? d.phatBieu : null,
                            loai == null ? d.yKien : List.of(),
                            loai == null ? null : d.pdf.get(loai));
                })
                .toList();
        return new QuanLy(tk, ct, ds);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void xuLy(int hop, int id, int nd, Lenh l) {
        nguoi.layTaiKhoanHoatDong(nd);
        var h = hops.findByIdForUpdate(hop).orElseThrow(PhongKhachService::loi);
        var k = guests
                .findById(id)
                .filter(x -> x.getCuocHop().getCuocHopId() == hop && thamGia(x))
                .orElseThrow(PhongKhachService::cam);
        var d = doc(k);
        if (l.ma() == null)
            throw loi();
        switch (l.ma()) {
        case "CHIA_SE", "THU_HOI" -> {
            if (!ThaoTacCuocHop.daKetThuc(h)
                    || l.loai() == null
                    ||
                    !Objects.equals(tep.banPdfHienHanh(h, l.loai(), nd), l.ban()))
                throw loi();
            if ("CHIA_SE".equals(l.ma()))
                d.pdf.put(l.loai(), l.ban());
            else
                d.pdf.remove(l.loai(), l.ban());
        }
        case "CO_MAT", "TU_CHOI" -> {
            if (!phanCong.laThuKyToChuc(h, nd))
                throw cam();
            if (!choDiemDanh(k) || !cho(d.diemDanh) || !d.diemDanh.equals(l.yeuCau()))
                throw loi();
            if ("CO_MAT".equals(l.ma())) {
                dieuHanh.diemDanhKhach(hop, id, nd, true);
                d.diemDanh = null;
            } else
                d.diemDanh = "TU_CHOI";
        }
        case "MOI_NOI", "DE_SAU", "XONG" -> {
            if (!ThaoTacCuocHop.laNguoiChuTri(h, nd))
                throw cam();
            if (!choNoi(k)
                    || !Objects.equals(l.yeuCau(), d.phatBieu)
                    ||
                    ("XONG".equals(l.ma()) ? !"MOI_NOI".equals(d.phatBieu) : !cho(d.phatBieu)))
                throw loi();
            d.phatBieu = l.ma();
        }
        default -> throw loi();
        }
        luu(k, d);
    }
}
