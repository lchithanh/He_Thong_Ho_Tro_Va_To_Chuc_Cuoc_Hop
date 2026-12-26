package com.example.demo.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.DoiSoatKhoTepResponses.BaoCaoDoiSoat;
import com.example.demo.dto.response.DoiSoatKhoTepResponses.MucDoiSoat;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.repository.TaiLieuCuocHopRepository;

import lombok.RequiredArgsConstructor;

/**
 * Doi soat chi doc metadata va filesystem.
 * Khong sua database, khong xoa hoac di chuyen tep.
 */
@Service
@RequiredArgsConstructor
public class DoiSoatKhoTepService {
    private static final int KICH_THUOC_TRANG = 500;
    private static final String LOAI_TAI_LIEU_DAU_VAO = "TAI_LIEU_DAU_VAO";

    private final TaiLieuCuocHopRepository taiLieuRepository;
    private final QuanLyDuongDanTepService duongDanTep;

    @Value("${app.upload.de-xuat-dir:uploads/de-xuat-cuoc-hop}")
    private String thuMucDeXuat;
    @Value("${app.upload.ke-hoach-dir:uploads/ke-hoach-cuoc-hop}")
    private String thuMucKeHoach;
    @Value("${app.upload.bien-ban-dir:uploads/bien-ban-cuoc-hop}")
    private String thuMucBienBan;
    @Value("${app.upload.ket-luan-dir:uploads/ket-luan-cuoc-hop}")
    private String thuMucKetLuan;
    @Value("${app.upload.nghi-quyet-dir:uploads/nghi-quyet}")
    private String thuMucNghiQuyet;
    @Value("${app.upload.chia-se-khach-ngoai-dir:uploads/chia-se-khach-ngoai}")
    private String thuMucChiaSeKhachNgoai;
    @Value("${app.upload.tai-lieu-trong-cuoc-hop-dir:uploads/tai-lieu-trong-cuoc-hop}")
    private String thuMucTaiLieuTrongCuocHop;

    @Transactional(readOnly = true)
    public BaoCaoDoiSoat doiSoat() {
        List<MucDoiSoat> chiTiet = new ArrayList<>();
        long tong = 0;
        long hopLe = 0;
        LinkedHashMap<String, Long> thongKe = new java.util.LinkedHashMap<String, Long>();

        int trang = 0;
        Page<TaiLieuCuocHop> ketQua;
        do {
            ketQua = taiLieuRepository
                    .findAll(
                            PageRequest.of(
                                            trang++,
                                            KICH_THUOC_TRANG,
                                            Sort.by(Sort.Direction.ASC, "taiLieuId")));

            for (TaiLieuCuocHop taiLieu : ketQua.getContent()) {
                tong++;
                MucDoiSoat muc = kiemTra(taiLieu);

                if (muc == null) {
                    hopLe++;
                } else {
                    chiTiet.add(muc);
                    thongKe.merge(muc.maVanDe(), 1L, Long::sum);
                }
            }
        } while (ketQua.hasNext());

        return new BaoCaoDoiSoat(
                tong,
                hopLe,
                chiTiet.size(),
                Map.copyOf(thongKe),
                List.copyOf(chiTiet),
                true);
    }

    private MucDoiSoat kiemTra(TaiLieuCuocHop taiLieu) {
        String loai = taiLieu.getLoaiTaiLieu();
        String duongDan = taiLieu.getDuongDanFile();
        String noiDung = taiLieu.getNoiDungVanBan();
        String ten;
        if (taiLieu.getTenFileGoc() == null) {
            ten = taiLieu.getTenTaiLieu();
        } else {
            ten = taiLieu.getTenFileGoc();
        }

        /*
         * TAI_LIEU_DAU_VAO co the la ghi chu van ban,
         * khong nhat thiet phai co tep vat ly.
         */
        if (LOAI_TAI_LIEU_DAU_VAO.equals(loai)
                && (duongDan == null || duongDan.isBlank())) {
            if (noiDung != null && !noiDung.isBlank()) {
                return null;
            }

            return vanDe(taiLieu,
                    ten,
                    "THIEU_NOI_DUNG",
                    "Tai lieu dau vao khong co tep dinh kem va cung khong co noi dung van ban.",
                    null);
        }

        Path root = thuMucTheoLoai(loai);

        if (root == null) {
            return vanDe(taiLieu,
                    ten,
                    "KHONG_RO_NHOM_TEP",
                    "Chua co cau hinh thu muc doi soat cho loai tai lieu: " + loai,
                    null);
        }

        if (duongDan == null || duongDan.isBlank()) {
            return vanDe(taiLieu,
                    ten,
                    "THIEU_DUONG_DAN",
                    "Ban ghi database chua co duong dan tep.",
                    null);
        }

        try {
            Path file = duongDanTep.resolve(root, duongDan, true);
            long kichThuoc = Files.size(file);
            Long kichThuocDb = taiLieu.getDungLuongByte();

            if (kichThuocDb != null && kichThuocDb.longValue() != kichThuoc) {
                return vanDe(taiLieu,
                        ten,
                        "SAI_KICH_THUOC",
                        "Dung luong trong database khac dung luong tep thuc te.",
                        kichThuoc);
            }

            return null;
        } catch (ResponseStatusException ex) {
            String ma;
            if (ex.getStatusCode().value() == HttpStatus.NOT_FOUND.value()) {
                ma = "THIEU_TEP";
            } else {
                ma = "DUONG_DAN_KHONG_HOP_LE";
            }

            return vanDe(taiLieu, ten, ma, ex.getReason(), null);
        } catch (IOException ex) {
            return vanDe(taiLieu,
                    ten,
                    "KHONG_DOC_DUOC",
                    "Khong the doc metadata cua tep tren may chu.",
                    null);
        }
    }

    private Path thuMucTheoLoai(String loai) {
        if ("DE_XUAT_CUOC_HOP".equals(loai)) {
            return Path.of(thuMucDeXuat);
        }
        if ("KE_HOACH_CUOC_HOP".equals(loai)) {
            return Path.of(thuMucKeHoach);
        }
        if ("BIEN_BAN_CUOC_HOP".equals(loai) || TepDieuChinhVanBanService.BIEN_BAN.equals(loai)) {
            return Path.of(thuMucBienBan);
        }
        if ("KET_LUAN_CUOC_HOP".equals(loai) || TepDieuChinhVanBanService.KET_LUAN.equals(loai)) {
            return Path.of(thuMucKetLuan);
        }
        if ("NGHI_QUYET".equals(loai)) {
            return Path.of(thuMucNghiQuyet);
        }
        if ("CHIA_SE_KHACH_NGOAI".equals(loai)) {
            return Path.of(thuMucChiaSeKhachNgoai);
        }
        if ("TAI_LIEU_TRONG_CUOC_HOP".equals(loai)) {
            return Path.of(thuMucTaiLieuTrongCuocHop);
        }
        return null;
    }

    private MucDoiSoat vanDe(
            TaiLieuCuocHop taiLieuCuocHop,
            String ten,
            String ma,
            String moTa,
            Long kichThuoc) {
        return new MucDoiSoat(
                taiLieuCuocHop.getTaiLieuId(),
                taiLieuCuocHop.getCuocHop() == null ? null : taiLieuCuocHop.getCuocHop().getCuocHopId(),
                taiLieuCuocHop.getLoaiTaiLieu(),
                ten,
                taiLieuCuocHop.getDuongDanFile(),
                taiLieuCuocHop.getDungLuongByte(),
                kichThuoc,
                ma,
                moTa == null ? "Khong xac dinh duoc nguyen nhan." : moTa);
    }
}
