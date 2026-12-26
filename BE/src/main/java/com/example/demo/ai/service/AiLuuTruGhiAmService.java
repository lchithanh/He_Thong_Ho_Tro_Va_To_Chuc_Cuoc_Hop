package com.example.demo.ai.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/** Lưu, đọc và xóa tệp ghi âm AI trong thư mục lưu trữ riêng. */
@Service
public class AiLuuTruGhiAmService {
    private final Path root;

    public AiLuuTruGhiAmService(@Value("${ai.storage.dir:private-ai-recordings}") String dir) {
        root = Path.of(dir).toAbsolutePath().normalize();
    }

    private Path path(String key) {
        if (!key.matches("[0-9a-f-]{36}")) {
            throw new IllegalArgumentException("Invalid storage key");
        }
        return root.resolve(key);
    }

    /** Ghi dữ liệu âm thanh vào tệp mới và trả về khóa tệp. */
    public String luu(byte[] data) {
        String key = UUID.randomUUID().toString();
        try {
            Files.createDirectories(root);
            Files.write(path(key), data, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
            return key;
        } catch (IOException e) {
            xoa(key);
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể lưu ghi âm");
        }
    }

    /** Đọc toàn bộ dữ liệu âm thanh theo khóa tệp. */
    public byte[] doc(String key) {
        try {
            Path p = path(key);
            if (!Files.isRegularFile(p, LinkOption.NOFOLLOW_LINKS)
                    || Files.size(p) > AiPhienAmService.MAX_AUDIO_BYTES) {
                throw new IOException();
            }
            try (InputStream in = Files.newInputStream(p, LinkOption.NOFOLLOW_LINKS)) {
                byte[] data = in.readNBytes(AiPhienAmService.MAX_AUDIO_BYTES + 1);
                if (data.length == 0 || data.length > AiPhienAmService.MAX_AUDIO_BYTES) {
                    throw new IOException();
                }
                return data;
            }
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không đọc được ghi âm");
        }
    }

    /** Xóa tệp ghi âm theo khóa nếu tệp tồn tại. */
    public void xoa(String key) {
        try {
            Files.deleteIfExists(path(key));
        } catch (IOException e) {
            /* orphan cleanup is an operational task */ }
    }
}
