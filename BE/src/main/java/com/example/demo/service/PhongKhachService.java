package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.PhanPhoiHoSo;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Nhận tương tác từ cổng khách và kiểm tra quyền điều tiết của thư ký hoặc chủ trì. */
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
    private final QuyenPhanPhoiService quyenPhanPhoi;
    private final jakarta.persistence.EntityManager em;

    public record Lenh(String ma, String noiDung, String loai, Integer ban, String yeuCau) {
    }

    public record GopY(String luc, String noiDung) {
    }

    public static class DuLieu {
        public String diemDanh, phatBieu;
        public Integer lich;
        public List<GopY> yKien = new ArrayList<>();
        public Map<String, String> canhBao = new HashMap<>();
        // Dữ liệu cũ để tương thích JSON. Quyền hiện tại nằm trong bảng phân phối.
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
            Map<String, Integer> pdf, Map<String, String> canhBao) {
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

    static String giaiDoan(CuocHop cuocHop) {
        if ("DA_HUY".equals(cuocHop.getTrangThai())) {
            return "DA_HUY";
        }
        if (ThaoTacCuocHop.daKetThuc(cuocHop)) {
            return "KET_THUC";
        }
        return ThaoTacCuocHop.dangDienRa(cuocHop) ? "DANG_HOP" : "SAP_HOP";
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

    boolean thamGia(KhachMoiCuocHop khachMoi) {
        return khachMoi.getKhachMoi() != null && "DONG_Y".equals(khachMoi.getTrangThaiMoi())
                && "HOAT_DONG".equals(khachMoi.getKhachMoi().getTrangThai())
                && !"DA_HUY".equals(khachMoi.getCuocHop().getTrangThai());
    }

    private DuLieu doc(KhachMoiCuocHop khachMoi) {
        DuLieu duLieu;
        if (khachMoi.getTuongTacKhach() == null) {
            duLieu = new DuLieu();
        } else {
            duLieu = json.readValue(khachMoi.getTuongTacKhach(), DuLieu.class);
        }
        LichHop lichHienHanh = ThaoTacCuocHop.lichHienHanh(khachMoi.getCuocHop());
        Integer id = lichHienHanh == null ? null : lichHienHanh.getLichHopId();
        // Yêu cầu điểm danh chỉ có hiệu lực với đúng lịch mà khách đã gửi yêu cầu.
        if (!Objects.equals(id, duLieu.lich) || "CO_MAT".equals(khachMoi.getTrangThaiThamDu())) {
            duLieu.diemDanh = null;
        }
        duLieu.lich = id;
        return duLieu;
    }

    private void luu(KhachMoiCuocHop khachMoi, DuLieu duLieu) {
        khachMoi.setTuongTacKhach(json.writeValueAsString(duLieu));
        realtime.baoCuocHop(khachMoi.getCuocHop(), null);
    }

    private boolean choDiemDanh(KhachMoiCuocHop khachMoi) {
        CuocHop cuocHop = khachMoi.getCuocHop();
        return thamGia(khachMoi)
                && !"CO_MAT".equals(khachMoi.getTrangThaiThamDu())
                && (ThaoTacCuocHop.dangDienRa(cuocHop)
                        || (ThaoTacCuocHop.coTheLapLich(cuocHop)
                                && ThaoTacCuocHop.coLichDaXacNhan(cuocHop)
                                && DieuKienBatDauService
                                        .trongGioDiemDanhTruocHop(
                                                ThaoTacCuocHop.lichHienHanh(cuocHop),
                                                LocalDateTime.now())));
    }

    private boolean choNoi(KhachMoiCuocHop khachMoi) {
        return thamGia(khachMoi)
                && duocNoi(
                        ThaoTacCuocHop.dangDienRa(khachMoi.getCuocHop()),
                        khachMoi.getLoaiKhach(),
                        khachMoi.getTrangThaiThamDu());
    }

    Map<String, Integer> pdfDuocCap(KhachMoiCuocHop khach) {
        if (!thamGia(khach)) return Map.of();
        Map<String, Integer> pdf = new HashMap<>();
        if (!ThaoTacCuocHop.daKetThuc(khach.getCuocHop())) return pdf;
        layPdfConHieuLuc(khach, pdf);
        return pdf;
    }

    /** Chỉ giới thiệu các bản PDF đã chia sẻ còn trùng phiên bản hiện hành. */
    public Phong xem(String ma) {
        KhachMoiCuocHop khachMoi = moi.timLoiMoi(ma);
        CuocHop cuocHop = khachMoi.getCuocHop();
        DuLieu duLieu = thamGia(khachMoi) ? doc(khachMoi) : new DuLieu();
        Map<String, Integer> pdf = pdfDuocCap(khachMoi);
        return new Phong(
                giaiDoan(cuocHop),
                cuocHop.getThoiGianBatDauThucTe(),
                cuocHop.getThoiGianKetThucThucTe(),
                khachMoi.getTrangThaiThamDu(),
                khachMoi.getThoiGianDiemDanh(),
                choDiemDanh(khachMoi),
                choNoi(khachMoi),
                duLieu.diemDanh,
                duLieu.phatBieu,
                duLieu.yKien,
                pdf, duLieu.canhBao);
    }

    static void canhBaoBanCu(KhachMoiCuocHop moi, String loai, String tin) {
        if (!"DONG_Y".equals(moi.getTrangThaiMoi())) return;
        DuLieu duLieu = moi.getTuongTacKhach() == null ? new DuLieu()
                : JSON_CANH_BAO.readValue(moi.getTuongTacKhach(), DuLieu.class);
        duLieu.canhBao.put(loai, tin);
        moi.setTuongTacKhach(JSON_CANH_BAO.writeValueAsString(duLieu));
    }

    private static final ObjectMapper JSON_CANH_BAO = new ObjectMapper();

    boolean duocNhanPdf(KhachMoiCuocHop khach, String loai, int phienBan) {
        return thamGia(khach) && quyenPhanPhoi.duocNhanKhach(khach.getCuocHop().getCuocHopId(),
                khach.getKhachMoiCuocHopId(), loai, phienBan);
    }

    public byte[] tai(String ma, String loai, int v) {
        KhachMoiCuocHop khachMoi = moi.timLoiMoi(ma);
        if (!ThaoTacCuocHop.daKetThuc(khachMoi.getCuocHop())
                || !duocNhanPdf(khachMoi, loai, v)) {
            throw cam();
        }
        return tep.taiChoKhach(khachMoi.getCuocHop(), loai, v);
    }

    /** Xác minh lại lời mời sau khi khóa rồi tiếp nhận điểm danh, phát biểu hoặc ý kiến. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void gui(String ma, Lenh lenh) {
        KhachMoiCuocHop khach = khoaVaXacMinhLoiMoi(ma);
        if (!thamGia(khach) || lenh.ma() == null) {
            throw cam();
        }

        DuLieu duLieu = doc(khach);
        if ("DIEM_DANH".equals(lenh.ma())) {
            if (!choDiemDanh(khach) || cho(duLieu.diemDanh)) {
                throw loi();
            }
            duLieu.diemDanh = LocalDateTime.now().toString();
        } else {
            if (!choNoi(khach)) {
                throw cam();
            }
            xuLyPhatBieuVaGopY(lenh, duLieu);
        }
        luu(khach, duLieu);
    }

    private KhachMoiCuocHop khoaVaXacMinhLoiMoi(String ma) {
        KhachMoiCuocHop khach = moi.timLoiMoi(ma);
        CuocHop cuocHop = hops.findByIdForUpdate(khach.getCuocHop().getCuocHopId())
                .orElseThrow(PhongKhachService::loi);
        // Lời mời có thể thay đổi trong lúc chờ khóa cuộc họp.
        em.refresh(cuocHop);
        em.refresh(khach);
        moi.timLoiMoi(ma);
        return khach;
    }

    private void xuLyPhatBieuVaGopY(Lenh lenh, DuLieu duLieu) {
        switch (lenh.ma()) {
            case "PHAT_BIEU" -> {
                if (cho(duLieu.phatBieu) || "MOI_NOI".equals(duLieu.phatBieu)) {
                    throw loi();
                }
                duLieu.phatBieu = LocalDateTime.now().toString();
            }
            case "RUT" -> {
                if (!cho(duLieu.phatBieu) && !"MOI_NOI".equals(duLieu.phatBieu)) {
                    throw loi();
                }
                duLieu.phatBieu = null;
            }
            case "Y_KIEN" -> themYKien(duLieu, lenh.noiDung());
            default -> throw loi();
        }
    }

    private void themYKien(DuLieu duLieu, String noiDung) {
        String yKien = noiDung == null ? "" : noiDung.strip();
        if (yKien.isEmpty() || yKien.length() > 1000 || duLieu.yKien.size() >= 50) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Mỗi ý kiến từ 1 đến 1.000 ký tự, tối đa 50 ý kiến.");
        }
        duLieu.yKien.add(new GopY(LocalDateTime.now().toString(), yKien));
    }

    static boolean cho(String s) {
        return s != null && s.contains("T") && Character.isDigit(s.charAt(0));
    }

    public QuanLy quanLy(int cuocHopId, int nguoiDungId, String loai, Integer ban) {
        nguoi.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = hops.findById(cuocHopId).orElseThrow(PhongKhachService::loi);
        boolean laThuKy = phanCong.laThuKyToChuc(cuocHop, nguoiDungId);
        boolean laChuTri = ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId);
        if (loai != null) {
            if (!ThaoTacCuocHop.daKetThuc(cuocHop)
                    || !Objects.equals(tep.banPdfHienHanh(cuocHop, loai, nguoiDungId), ban)) {
                throw loi();
            }
        } else if (!laThuKy && !laChuTri)
            throw cam();
        List<Dong> danhSachKhachTam = new ArrayList<>();
        for (KhachMoiCuocHop khachMoiCuocHop : guests
                .findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(cuocHopId)) {
            if (!thamGia(khachMoiCuocHop)) {
                continue;
            }
            danhSachKhachTam.add(taoDongQuanLy(khachMoiCuocHop, loai));
        }
        List<Dong> danhSachKhach = Collections.unmodifiableList(danhSachKhachTam);
        return new QuanLy(laThuKy, laChuTri, danhSachKhach);
    }

    private Dong taoDongQuanLy(KhachMoiCuocHop khachMoi, String loai) {
        DuLieu duLieu = doc(khachMoi);
        Integer id = khachMoi.getKhachMoiCuocHopId();
        String hoTen = khachMoi.getKhachMoi().getHoTen();

        // Màn hình chia sẻ văn bản chỉ cần phiên bản PDF mà khách đã được cấp.
        if (loai != null) {
            return new Dong(id, hoTen, null, null, List.of(), pdfDuocCap(khachMoi).get(loai));
        }
        String diemDanh = choDiemDanh(khachMoi) ? duLieu.diemDanh : null;
        String phatBieu = choNoi(khachMoi) ? duLieu.phatBieu : null;
        return new Dong(id, hoTen, diemDanh, phatBieu, duLieu.yKien, null);
    }

    /** Phân quyền xử lý theo loại yêu cầu của khách và đối chiếu mốc yêu cầu đang chờ. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void xuLy(int cuocHopId, int id, int nguoiDungId, Lenh lenh) {
        nguoi.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = hops.findByIdForUpdate(cuocHopId).orElseThrow(PhongKhachService::loi);
        KhachMoiCuocHop khachMoi = timKhachDuocThamGia(id, cuocHopId);
        DuLieu duLieu = doc(khachMoi);
        if (lenh.ma() == null) {
            throw loi();
        }
        switch (lenh.ma()) {
        case "CHIA_SE", "THU_HOI" -> {
            if (!ThaoTacCuocHop.daKetThuc(cuocHop)
                    || lenh.loai() == null
                    || !Objects.equals(tep.banPdfHienHanh(cuocHop, lenh.loai(), nguoiDungId), lenh.ban())) {
                throw loi();
            }
            quyenPhanPhoi.capNhat(cuocHopId, lenh.loai(), lenh.ban(), null, id,
                    "THU_HOI".equals(lenh.ma()), null);
        }
        case "CO_MAT", "TU_CHOI" -> {
            // Đối chiếu mốc yêu cầu để tránh duyệt nhầm một lần điểm danh mới.
            if (!phanCong.laThuKyToChuc(cuocHop, nguoiDungId)) {
                throw cam();
            }
            if (!choDiemDanh(khachMoi) || !cho(duLieu.diemDanh) || !duLieu.diemDanh.equals(lenh.yeuCau())) {
                throw loi();
            }
            if ("CO_MAT".equals(lenh.ma())) {
                dieuHanh.diemDanhKhach(cuocHopId, id, nguoiDungId, true);
                duLieu.diemDanh = null;
            } else {
                duLieu.diemDanh = "TU_CHOI";
            }
        }
        case "MOI_NOI", "DE_SAU", "XONG" -> {
            if (!ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId)) {
                throw cam();
            }
            if (!choNoi(khachMoi)
                    || !Objects.equals(lenh.yeuCau(), duLieu.phatBieu)
                    || ("XONG".equals(lenh.ma()) ? !"MOI_NOI".equals(duLieu.phatBieu) : !cho(duLieu.phatBieu))) {
                throw loi();
            }
            duLieu.phatBieu = lenh.ma();
        }
        default -> throw loi();
        }
        luu(khachMoi, duLieu);
    }

    private void layPdfConHieuLuc(KhachMoiCuocHop khach, Map<String, Integer> pdf) {
        CuocHop hop = khach.getCuocHop();
        for (PhanPhoiHoSo quyen : quyenPhanPhoi.quyenCuaKhach(hop.getCuocHopId(), khach.getKhachMoiCuocHopId())) {
            String loai = quyen.getLoaiVanBan();
            int ban = quyen.getPhienBan();
            try {
                if (tep.banPdfHienHanh(hop, loai, null) == ban) pdf.put(loai, ban);
            } catch (ResponseStatusException ex) {
                if (ex.getStatusCode().value() != 404) throw ex;
            }
        }
    }

    private KhachMoiCuocHop timKhachDuocThamGia(int id, int cuocHopId) {
        KhachMoiCuocHop khach = guests.findById(id).orElse(null);
        if (khach == null || khach.getCuocHop().getCuocHopId() != cuocHopId || !thamGia(khach)) {
            throw PhongKhachService.cam();
        }
        return khach;
    }
}
