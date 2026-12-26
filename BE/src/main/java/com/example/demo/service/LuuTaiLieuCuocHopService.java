package com.example.demo.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses.TepTaiLieu;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.repository.TaiLieuCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Quản lý tệp vật lý khi lưu, đọc hoặc xóa tài liệu gắn với cuộc họp. */
@Service
@RequiredArgsConstructor
public class LuuTaiLieuCuocHopService {

    static final String LOAI_DE_XUAT = "DE_XUAT_CUOC_HOP";
    private static final long DUNG_LUONG_TOI_DA = 10L * 1024 * 1024;
    private static final Set<String> DINH_DANG_HO_TRO = Set.of("pdf", "doc", "docx", "xls", "xlsx");

    private final CapNhatHoSoRealtime capNhatRealtime;
    private final TaiLieuCuocHopRepository taiLieuCuocHopRepository;
    private final QuanLyDuongDanTepService duongDanTep;

    @Transactional(propagation = Propagation.MANDATORY)
    public Integer luuTaiLieu(
            CuocHop cuocHop,
            NguoiDung nguoiTaiLen,
            MultipartFile file,
            String loaiTaiLieu,
            Path thuMuc) {

        kiemTraTepTaiLen(file);

        String tenGoc = layTenFileGoc(file);
        String dinhDang = layDinhDangHopLe(tenGoc);

        Path duongDan = null;

        try {
            Files.createDirectories(thuMuc);
            Path fileMoi = Files.createTempFile(thuMuc, "tai-lieu-", "." + dinhDang);
            duongDan = fileMoi;

            TransactionSynchronizationManager
                    .registerSynchronization(
                            new TransactionSynchronization() {
                                @Override
                                public void afterCompletion(int status) {
                                    if (status == STATUS_ROLLED_BACK) {
                                        xoaFileVaGhiLog(fileMoi);
                                    }
                                }
                            });

            try (InputStream input = file.getInputStream()) {
                Files.copy(input, fileMoi, StandardCopyOption.REPLACE_EXISTING);
            }
            long kichThuocThucTe = Files.size(fileMoi);
            if (kichThuocThucTe > DUNG_LUONG_TOI_DA) {
                throw new ResponseStatusException(
                        HttpStatus.PAYLOAD_TOO_LARGE,
                        "File không được vượt quá 10 MB");
            }

            TaiLieuCuocHop taiLieu = new TaiLieuCuocHop();
            taiLieu.setCuocHop(cuocHop);
            if (LOAI_DE_XUAT.equals(loaiTaiLieu)) {
                taiLieu.setDeXuat(cuocHop.getDeXuat());
            }
            taiLieu.setNguoiTaiLen(nguoiTaiLen);
            taiLieu.setTenTaiLieu(tenGoc);
            taiLieu.setTenFileGoc(tenGoc);
            taiLieu.setLoaiTaiLieu(loaiTaiLieu);
            taiLieu.setDuongDanFile(duongDanTep.taoDuongDanLuu(thuMuc, fileMoi));
            taiLieu.setDinhDangFile(dinhDang);
            taiLieu.setDungLuongByte(kichThuocThucTe);
            taiLieu.setTrangThaiXuLy("CHUA_XU_LY");

            Integer taiLieuId = taiLieuCuocHopRepository.saveAndFlush(taiLieu).getTaiLieuId();
            capNhatRealtime.baoCho(nguoiTaiLen.getNguoiDungId());
            return taiLieuId;
        } catch (ResponseStatusException ex) {
            if (duongDan != null) {
                xoaFileVaGhiLog(duongDan);
            }
            throw ex;
        } catch (IOException | RuntimeException ex) {
            if (duongDan != null) {
                xoaFileVaGhiLog(duongDan);
            }
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể lưu tài liệu cuộc họp",
                    ex);
        }
    }

    private void kiemTraTepTaiLen(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn file");
        }
        if (file.getSize() > DUNG_LUONG_TOI_DA) {
            throw new ResponseStatusException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "File không được vượt quá 10 MB");
        }
    }

    private String layDinhDangHopLe(String tenGoc) {
        int viTriCham = tenGoc.lastIndexOf('.');
        String dinhDang;
        if (viTriCham >= 0) {
            dinhDang = tenGoc.substring(viTriCham + 1).toLowerCase(Locale.ROOT);
        } else {
            dinhDang = "";
        }

        if (!DINH_DANG_HO_TRO.contains(dinhDang)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ hỗ trợ PDF, Word và Excel");
        }
        return dinhDang;
    }

    TepTaiLieu docTep(TaiLieuCuocHop taiLieu, Path thuMucUpload) {
        Path file = duongDanTep.resolve(thuMucUpload, taiLieu.getDuongDanFile(), true);
        try {
            long kichThuoc = Files.size(file);
            if (kichThuoc > DUNG_LUONG_TOI_DA) {
                throw new ResponseStatusException(
                        HttpStatus.PAYLOAD_TOO_LARGE,
                        "Tệp vượt quá 10 MB");
            }
            byte[] duLieu;
            try (InputStream input = Files.newInputStream(file)) {
                duLieu = input.readNBytes((int) DUNG_LUONG_TOI_DA + 1);
            }
            if (duLieu.length > DUNG_LUONG_TOI_DA) {
                throw new ResponseStatusException(
                        HttpStatus.PAYLOAD_TOO_LARGE,
                        "Tệp vượt quá 10 MB");
            }
            String ten = taiLieu.getTenFileGoc();
            return new TepTaiLieu(
                    ten == null || ten.isBlank() ? "tai-lieu" : ten.replaceAll("[\\p{Cntrl}]", ""),
                    duLieu);
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể đọc tệp tài liệu",
                    ex);
        }
    }

    private String layTenFileGoc(MultipartFile file) {
        String tenGoc = file.getOriginalFilename();

        if (tenGoc == null || tenGoc.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tên file không hợp lệ");
        }

        tenGoc = tenGoc.replace('\\', '/');
        tenGoc = tenGoc.substring(tenGoc.lastIndexOf('/') + 1);

        if (tenGoc.isBlank() || tenGoc.length() > 255) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tên file phải có từ 1 đến 255 ký tự");
        }

        return tenGoc;
    }

    void xoaFileVaGhiLog(Path file) {
        try {
            Files.deleteIfExists(file);
        } catch (IOException ex) {
            System.getLogger(LuuTaiLieuCuocHopService.class.getName())
                    .log(System.Logger.Level.ERROR,
                            "Không thể dọn file: " + file,
                            ex);
        }
    }
}
