package com.example.demo.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/**
 * Chuẩn hóa đường dẫn tệp của kho tài liệu cuộc họp.
 * Đường dẫn mới lưu tương đối theo thư mục nghiệp vụ; đường dẫn tuyệt đối cũ
 * vẫn được đọc nếu nằm bên trong đúng thư mục được phép.
 */
@Service
public class QuanLyDuongDanTepService {

    public String taoDuongDanLuu(Path thuMucGoc, Path tep) {
        Path root = thuMucGoc.toAbsolutePath().normalize();
        Path file = tep.toAbsolutePath().normalize();
        if (!file.startsWith(root)) {
            throw loi(HttpStatus.CONFLICT, "Tệp nằm ngoài thư mục lưu trữ được phép");
        }
        try {
            Path rootThat = root.toRealPath();
            Path fileThat = file.toRealPath();
            if (!fileThat.startsWith(rootThat) || !Files.isRegularFile(fileThat)) {
                throw loi(HttpStatus.CONFLICT, "Đường dẫn tệp không hợp lệ");
            }
            return root.relativize(file).toString().replace('\\\\', '/');
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Không thể xác minh tệp vừa lưu", ex);
        }
    }

    public Path resolve(Path thuMucGoc, String duongDanLuu, boolean batBuocTonTai) {
        if (duongDanLuu == null || duongDanLuu.isBlank()) {
            throw loi(HttpStatus.NOT_FOUND, "Tài liệu chưa có tệp");
        }

        Path root = thuMucGoc.toAbsolutePath().normalize();
        try {
            Path luu = Path.of(duongDanLuu.replace('\\\\', '/'));
            Path file = (luu.isAbsolute() ? luu : root.resolve(luu)).normalize();

            if (!file.startsWith(root)) {
                throw loi(HttpStatus.CONFLICT, "Đường dẫn tài liệu không hợp lệ");
            }

            if (!Files.exists(file)) {
                if (batBuocTonTai) {
                    throw loi(HttpStatus.NOT_FOUND, "Tệp tài liệu không còn trên máy chủ");
                }
                return file;
            }

            Path rootThat = root.toRealPath();
            Path fileThat = file.toRealPath();
            if (!fileThat.startsWith(rootThat) || !Files.isRegularFile(fileThat)) {
                throw loi(HttpStatus.CONFLICT, "Đường dẫn tài liệu không hợp lệ");
            }
            return fileThat;
        } catch (InvalidPathException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đường dẫn tài liệu không hợp lệ", ex);
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Không thể kiểm tra đường dẫn tệp", ex);
        }
    }

    private static ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
