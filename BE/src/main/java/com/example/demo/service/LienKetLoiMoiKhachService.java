package com.example.demo.service;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.LienKetLoiMoiKhachResponses.CapNhat;
import com.example.demo.dto.response.TrangThaiEmailDoiLichResponses;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.model.LienKetLoiMoiKhachModel.MaMoi;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.LienKetLoiMoiKhachRepository;

/** Tạo mã truy cập lời mời và theo dõi thông báo dời lịch cho khách ngoài. */
@Service
public class LienKetLoiMoiKhachService {
    private static final SecureRandom NGUON_MA = new SecureRandom();
    private static final Set<String> TRANG_THAI_NHAN_CAP_NHAT = Set.of("CHO_PHAN_HOI", "DONG_Y");

    private final LienKetLoiMoiKhachRepository truyVanLienKetLoiMoiKhach;
    private final KhachMoiCuocHopRepository loiMoiRepository;
    private final ApplicationEventPublisher suKien;
    private final TrangThaiEmailDoiLich trangThaiDoiLich;
    private final String urlCongKhai;
    private final boolean batGuiEmail;

    public LienKetLoiMoiKhachService(
            LienKetLoiMoiKhachRepository truyVanLienKetLoiMoiKhach,
            KhachMoiCuocHopRepository loiMoiRepository,
            ApplicationEventPublisher suKien,
            TrangThaiEmailDoiLich trangThaiDoiLich,
            @Value("${app.url-cong-khai:http://localhost:5173}") String urlCongKhai,
            @Value("${app.email.enabled:false}") boolean batGuiEmail) {
        this.truyVanLienKetLoiMoiKhach = truyVanLienKetLoiMoiKhach;
        this.loiMoiRepository = loiMoiRepository;
        this.suKien = suKien;
        this.trangThaiDoiLich = trangThaiDoiLich;
        this.urlCongKhai = urlCongKhai;
        this.batGuiEmail = batGuiEmail;
    }

    MaMoi taoMa() {
        byte[] duLieu = new byte[32];
        NGUON_MA.nextBytes(duLieu);
        String ma = Base64.getUrlEncoder().withoutPadding().encodeToString(duLieu);
        return new MaMoi(layUrl(), bamMa(ma));
    }

    void ghiNhan(KhachMoiCuocHop loiMoi, MaMoi ma, String noiDung) {
        suKien.publishEvent(new DongBoKhach.ThayDoi(loiMoi.getKhachMoi().getKhachMoiId()));
        truyVanLienKetLoiMoiKhach.ghiNhan(loiMoi.getKhachMoiCuocHopId(), ma.bam(), noiDung);
    }

    List<CapNhat> lichSu(KhachMoiCuocHop loiMoi) {
        return truyVanLienKetLoiMoiKhach.lichSu(loiMoi.getKhachMoiCuocHopId());
    }

    void baoDeXuatDoiLich(LichHop lich, String tieuDe, String noiDung, boolean guiLai) {
        if (guiLai && !batGuiEmail) {
            return;
        }
        List<KhachMoiCuocHop> loiMoi = loiMoiRepository
                .findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(
                        lich.getCuocHop().getCuocHopId());
        Set<Integer> canGuiLai = guiLai ? layIdKhachCanGuiLai(lich) : Set.<Integer>of();
        for (KhachMoiCuocHop khach : loiMoi) {
            if ((!TRANG_THAI_NHAN_CAP_NHAT.contains(khach.getTrangThaiMoi())
                    && !("TU_CHOI".equals(khach.getTrangThaiMoi()) && khach.isNhanDoiLich()))
                    || !"HOAT_DONG".equals(khach.getKhachMoi().getTrangThai())
                    || khach.getHanTruyCap() == null
                    || (guiLai && !canGuiLai.contains(khach.getKhachMoiCuocHopId()))) {
                continue;
            }
            MaMoi ma = taoMa();
            ghiNhan(khach, ma, tieuDe);
            if (batGuiEmail) {
                trangThaiDoiLich
                        .xepGui(lich.getLichHopId(),
                                "KHACH",
                                khach.getKhachMoiCuocHopId(),
                                khach.getKhachMoi().getEmail(),
                                "[Họp hành chính] " + tieuDe,
                                noiDung + "\n\nXem hồ sơ cập nhật:\n" + ma.duongDan(),
                                guiLai);
            }
        }
    }

    void baoCapNhat(CuocHop cuocHop, Integer lichHopId, String tieuDe, String noiDung) {
        for (KhachMoiCuocHop loiMoi : loiMoiRepository
                .findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(
                        cuocHop.getCuocHopId())) {
            baoCapNhatChoKhach(loiMoi, lichHopId, tieuDe, noiDung);
        }
    }

    void baoCapNhatChoKhach(
            KhachMoiCuocHop loiMoi,
            Integer lichHopId,
            String tieuDe,
            String noiDung) {
        if (loiMoi.getHanTruyCap() == null
                || "DA_HUY".equals(loiMoi.getTrangThaiMoi())
                || !"HOAT_DONG".equals(loiMoi.getKhachMoi().getTrangThai())) {
            return;
        }
        MaMoi ma = taoMa();
        ghiNhan(loiMoi, ma, tieuDe);
        String email = loiMoi.getKhachMoi().getEmail();
        if (batGuiEmail
                && TRANG_THAI_NHAN_CAP_NHAT.contains(loiMoi.getTrangThaiMoi())
                && email != null
                && !email.toLowerCase(Locale.ROOT).endsWith(".invalid")) {
            suKien
                    .publishEvent(
                            new EmailCanGui(
                                    lichHopId,
                                    List.of(email),
                                    "[Họp hành chính] " + tieuDe,
                                    noiDung + "\n\nXem hồ sơ cập nhật:\n" + ma.duongDan(),
                                    null));
        }
    }

    private static String bamMa(String ma) {
        try {
            return HexFormat.of()
                    .formatHex(
                            MessageDigest.getInstance("SHA-256")
                                    .digest(ma.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

    private String layUrl() {
        return diaChiWeb() + "/khach";
    }

    String diaChiWeb() {
        try {
            URI uri = URI.create(urlCongKhai.strip());
            String host = uri.getHost();
            boolean local = "localhost".equals(host) || "127.0.0.1".equals(host);
            if (host != null
                    && uri.getUserInfo() == null
                    && uri.getQuery() == null
                    && uri.getFragment() == null
                    && ("https".equalsIgnoreCase(uri.getScheme())
                            || local && "http".equalsIgnoreCase(uri.getScheme()))) {
                return uri.toASCIIString().replaceFirst("/+$", "");
            }
        } catch (IllegalArgumentException ignored) {
            // Báo cùng một lỗi cấu hình cho mọi URL không hợp lệ.
        }
        throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Chưa cấu hình URL trang khách hợp lệ");
    }

    private Set<Integer> layIdKhachCanGuiLai(LichHop lich) {
        Set<Integer> danhSachKetQua = new HashSet<>();
        for (TrangThaiEmailDoiLichResponses.KetQua ketQua :
                trangThaiDoiLich.layKetQua(lich.getLichHopId())) {
            if (!"KHACH".equals(ketQua.loai()) || !"LOI".equals(ketQua.trangThai())) {
                continue;
            }
            Integer ma = ketQua.nguoiNhanId();
            danhSachKetQua.add(ma);
        }
        return danhSachKetQua;
    }
}
