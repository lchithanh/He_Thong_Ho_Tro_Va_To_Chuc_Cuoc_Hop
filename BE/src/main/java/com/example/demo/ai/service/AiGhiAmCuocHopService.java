package com.example.demo.ai.service;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.ai.repository.AiGhiAmRepository;

/** Quản lý metadata và tải lên các tệp ghi âm của cuộc họp. */
@Service
public class AiGhiAmCuocHopService {
    private final AiQuyenCuocHopService permissions;
    private final AiGhiAmRepository repo;
    private final AiLuuTruGhiAmService storage;

    public AiGhiAmCuocHopService(
            AiQuyenCuocHopService permissions,
            AiGhiAmRepository repo,
            AiLuuTruGhiAmService storage) {
        this.permissions = permissions;
        this.repo = repo;
        this.storage = storage;
    }

    /** Lấy danh sách bản ghi âm thuộc cuộc họp. */
    public List<AiGhiAmRepository.GhiAm> danhSach(int hop, int user) {
        permissions.kiemTra(hop, user);
        return repo.danhSach(hop);
    }

    /** Lưu một hoặc nhiều tệp ghi âm và tạo metadata tương ứng. */
    public List<AiGhiAmRepository.GhiAm> upload(
            int hop,
            int user,
            MultipartFile file,
            boolean consent) {
        permissions.kiemTra(hop, user);
        if (file.isEmpty() || file.getSize() > AiPhienAmService.MAX_AUDIO_BYTES) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File phải từ 1 byte đến 10 MiB");
        }
        byte[] data;
        try (InputStream in = file.getInputStream()) {
            data = in.readNBytes(AiPhienAmService.MAX_AUDIO_BYTES + 1);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không đọc được file");
        }
        if (data.length == 0 || data.length > AiPhienAmService.MAX_AUDIO_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dung lượng không hợp lệ");
        }
        String mime = nhanDang(data);
        String name = java.util.Objects
                .toString(file.getOriginalFilename(), "ghi-am")
                .replaceAll("[\\\\/\\p{Cntrl}]", "_");
        if (name.length() > 255) {
            name = name.substring(0, 255);
        }
        String key = storage.luu(data);
        try {
            permissions.kiemTra(hop, user);
            repo.luu(hop, user, name, key, mime, data.length, consent);
        } catch (RuntimeException e) {
            storage.xoa(key);
            throw e;
        }
        return repo.danhSach(hop);
    }

    static String nhanDang(byte[] b) {
        if (b.length >= 12 && match(b, 4, "ftyp")) {
            return "audio/mp4";
        }
        if (b.length >= 12 && match(b, 0, "RIFF") && match(b, 8, "WAVE")) {
            return "audio/wav";
        }
        if (b.length >= 4 && match(b, 0, "OggS")) {
            return "audio/ogg";
        }
        if (b.length >= 4 && match(b, 0, "fLaC")) {
            return "audio/flac";
        }
        if (b.length >= 4
                && (b[0] & 255) == 0x1a
                && (b[1] & 255) == 0x45
                && (b[2] & 255) == 0xdf
                && (b[3] & 255) == 0xa3) {
            return "audio/webm";
        }
        if (b.length >= 3 && (match(b, 0, "ID3") || ((b[0] & 255) == 255 && (b[1] & 224) == 224))) {
            return "audio/mpeg";
        }
        throw new ResponseStatusException(
                HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                "Định dạng âm thanh không hỗ trợ");
    }

    private static boolean match(byte[] b, int offset, String s) {
        if (b.length < offset + s.length()) {
            return false;
        }
        for (int i = 0; i < s.length(); i++)
            if (b[offset + i] != (byte) s.charAt(i)) {
                return false;
            }
        return true;
    }
}
