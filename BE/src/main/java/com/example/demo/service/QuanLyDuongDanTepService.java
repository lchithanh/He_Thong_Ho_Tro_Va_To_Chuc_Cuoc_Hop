package com.example.demo.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/**
 * Chuẩn hóa đường dẫn tệp của kho tài liệu cuộc họp.
 * Đường dẫn mới lưu tương đối theo thư mục nghiệp vụ; hỗ trợ cả đường dẫn
 * tuyệt đối cũ và đường dẫn tương đối cũ tính từ thư mục chạy backend.
 */
@Service
public class QuanLyDuongDanTepService {

    /** Kiểm tra cả đường dẫn thực để liên kết tượng trưng không dẫn ra ngoài thư mục lưu trữ. */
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
            return root.relativize(file).toString().replace(java.io.File.separatorChar, '/');
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể xác minh tệp vừa lưu",
                    ex);
        }
    }

    /** Kiểm tra đường dẫn thực tế trước khi cho phép truy cập tệp trong kho. */
    public Path resolve(Path thuMucGoc, String duongDanLuu, boolean batBuocTonTai) {
        if (duongDanLuu == null || duongDanLuu.isBlank()) {
            throw loi(HttpStatus.NOT_FOUND, "Tài liệu chưa có tệp");
        }

        Path root = thuMucGoc.toAbsolutePath().normalize();
        try {
            Path luu = Path.of(duongDanLuu);
            List<Path> ungVien = new ArrayList<>();
            if (luu.isAbsolute()) {
                ungVien.add(luu.normalize());
            } else {
                // Đường dẫn mới: tương đối với thư mục nghiệp vụ.
                ungVien.add(root.resolve(luu).normalize());
                // Tương thích dữ liệu cũ dạng uploads/... tính từ thư mục chạy BE.
                ungVien.add(Path.of("").toAbsolutePath().normalize().resolve(luu).normalize());
            }

            Path ungVienTrongKho = null;
            for (Path ungVienFile : ungVien) {
                if (!ungVienFile.startsWith(root)) {
                    continue;
                }
                if (ungVienTrongKho == null) {
                    ungVienTrongKho = ungVienFile;
                }
                if (!Files.exists(ungVienFile)) {
                    continue;
                }

                Path rootThat = root.toRealPath();
                Path fileThat = ungVienFile.toRealPath();
                if (!fileThat.startsWith(rootThat) || !Files.isRegularFile(fileThat)) {
                    throw loi(HttpStatus.CONFLICT, "Đường dẫn tài liệu không hợp lệ");
                }
                return fileThat;
            }

            if (ungVienTrongKho == null) {
                throw loi(HttpStatus.CONFLICT, "Đường dẫn tài liệu không hợp lệ");
            }
            if (batBuocTonTai) {
                throw loi(HttpStatus.NOT_FOUND, "Tệp tài liệu không còn trên máy chủ");
            }
            return ungVienTrongKho;
        } catch (InvalidPathException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Đường dẫn tài liệu không hợp lệ",
                    ex);
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể kiểm tra đường dẫn tệp",
                    ex);
        }
    }

    private static ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
