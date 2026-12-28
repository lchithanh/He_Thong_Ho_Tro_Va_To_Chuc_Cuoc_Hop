package com.example.demo.service;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.repository.TaiLieuCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Kiểm tra và lưu tệp quyết định kèm yêu cầu điều chỉnh văn bản sau phát hành. */
@Service
@RequiredArgsConstructor
public class TepDieuChinhVanBanService {
    private final LuuTaiLieuCuocHopService luuTaiLieu;
    private final TaiLieuCuocHopRepository taiLieuRepository;

    @Value("${app.upload.bien-ban-dir:uploads/bien-ban-cuoc-hop}")
    private String thuMucBienBan;
    @Value("${app.upload.ket-luan-dir:uploads/ket-luan-cuoc-hop}")
    private String thuMucKetLuan;

    static final String BIEN_BAN = "BIEN_BAN_SAU_PHAT_HANH";
    static final String KET_LUAN = "KET_LUAN_SAU_PHAT_HANH";

    private static String loaiTep(String loai) {
        return switch (loai) {
        case "bien-ban" -> BIEN_BAN;
        case "ket-luan" -> KET_LUAN;
        default ->
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại văn bản không hợp lệ");
        };
    }

    private Path thuMuc(String loai) {
        return Path
                .of(BIEN_BAN.equals(loaiTep(loai)) ? thuMucBienBan : thuMucKetLuan)
                .toAbsolutePath()
                .normalize();
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public LichSuVanBanPhatHanh.Tep luu(
            CuocHop hop,
            NguoiDung nguoi,
            String loai,
            MultipartFile file) {
        byte[] data = kiemTra(file);
        int id = luuTaiLieu.luuTaiLieu(hop, nguoi, file, loaiTep(loai), thuMuc(loai));
        return new LichSuVanBanPhatHanh.Tep(id, file.getOriginalFilename(), sha256(data));
    }

    LuuTaiLieuCuocHopResponses.TepTaiLieu tai(
            Integer hopId,
            String loai,
            LichSuVanBanPhatHanh.Tep meta) {
        TaiLieuCuocHop taiLieu = timTepPhienBan(meta, loai, hopId);
        LuuTaiLieuCuocHopResponses.TepTaiLieu tep = luuTaiLieu.docTep(taiLieu, thuMuc(loai));
        if (!sha256(tep.noiDung()).equals(meta.sha256())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Tệp không khớp mã kiểm tra của phiên bản");
        }
        return tep;
    }

    static byte[] kiemTra(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > 10L * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chọn 1 tệp PDF hoặc DOCX tối đa 10 MB");
        }
        String ten = file.getOriginalFilename();
        if (ten == null
                || ten.length() > 180
                || ten.contains("/")
                || ten.contains("\\")
                || ten.chars().anyMatch(Character::isISOControl)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tên tệp không hợp lệ (tối đa 180 ký tự)");
        }
        String lower = ten.toLowerCase(Locale.ROOT);
        try {
            if (lower.endsWith(".pdf")) {
                return TepPhatHanhService.kiemTraPdf(file);
            }
            if (!lower.endsWith(".docx")) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Chỉ hỗ trợ PDF hoặc Word (.docx)");
            }
            byte[] data = file.getBytes();
            if (data.length > 10L * 1024 * 1024) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tệp vượt quá 10 MB");
            }
            // Kiểm tra cấu trúc gói Word, không phân tích XML hoặc chạy macro.
            boolean contentTypes = false, document = false;
            int entries = 0;
            long expanded = 0;
            byte[] buffer = new byte[8192];
            try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(data))) {
                for (ZipEntry entry = zip.getNextEntry(); entry != null; entry = zip.getNextEntry()) {
                    if (++entries > 2048
                            || entry.getName().toLowerCase(Locale.ROOT).endsWith("vbaproject.bin")) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Gói DOCX không được hỗ trợ");
                    }
                    contentTypes |= "[Content_Types].xml".equals(entry.getName())
                            && !entry.isDirectory();
                    document |= "word/document.xml".equals(entry.getName()) && !entry.isDirectory();
                    int n;
                    while ((n = zip.read(buffer)) != -1) {
                        expanded += n;
                        if (expanded > 50L * 1024 * 1024) {
                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Gói DOCX giải nén quá lớn");
                        }
                    }
                }
            }
            if (!contentTypes || !document) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Tệp không có cấu trúc Word DOCX hợp lệ");
            }
            return data;
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không đọc được tệp PDF/DOCX",
                    e);
        }
    }

    private static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private TaiLieuCuocHop timTepPhienBan(
            LichSuVanBanPhatHanh.Tep meta, String loai, Integer hopId) {
        TaiLieuCuocHop taiLieu = taiLieuRepository.findById(meta.taiLieuId()).orElse(null);
        if (taiLieu == null
                || !loaiTep(loai).equals(taiLieu.getLoaiTaiLieu())
                || taiLieu.getCuocHop() == null
                || !hopId.equals(taiLieu.getCuocHop().getCuocHopId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tệp phiên bản");
        }
        return taiLieu;
    }
}
