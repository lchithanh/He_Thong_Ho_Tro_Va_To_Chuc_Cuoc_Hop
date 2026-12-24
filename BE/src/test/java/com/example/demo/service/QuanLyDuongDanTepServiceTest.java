package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class QuanLyDuongDanTepServiceTest {

    @TempDir
    Path thuMucTam;

    private final QuanLyDuongDanTepService service = new QuanLyDuongDanTepService();

    @Test
    void taoVaDocDuocDuongDanTuongDoi() throws Exception {
        Path root = Files.createDirectories(thuMucTam.resolve("ke-hoach"));
        Path file = Files.writeString(root.resolve("tep.docx"), "noi dung");

        String duongDanLuu = service.taoDuongDanLuu(root, file);

        assertEquals("tep.docx", duongDanLuu);
        assertEquals(file.toRealPath(), service.resolve(root, duongDanLuu, true));
    }

    @Test
    void vanDocDuocDuongDanTuyetDoiCu() throws Exception {
        Path root = Files.createDirectories(thuMucTam.resolve("de-xuat"));
        Path file = Files.writeString(root.resolve("tep.pdf"), "pdf");

        assertEquals(file.toRealPath(), service.resolve(root, file.toString(), true));
    }

    @Test
    void vanDocDuocDuongDanTuongDoiCuTinhTuThuMucChayBackend() throws Exception {
        Path thuMucChay = Path.of("").toAbsolutePath().normalize();
        Path thuMucTamTrongDuAn = Files.createTempDirectory(thuMucChay, "kiem-tra-duong-dan-cu-");
        try {
            Path root = Files.createDirectories(thuMucTamTrongDuAn.resolve("uploads/nghi-quyet"));
            Path file = Files.writeString(root.resolve("nghi-quyet.pdf"), "pdf-cu");
            String duongDanCu = thuMucChay.relativize(file).toString();

            assertEquals(file.toRealPath(), service.resolve(root, duongDanCu, true));
        } finally {
            try (var paths = Files.walk(thuMucTamTrongDuAn)) {
                paths.sorted(java.util.Comparator.reverseOrder()).forEach(path -> {
                    try {
                        Files.deleteIfExists(path);
                    } catch (java.io.IOException ex) {
                        throw new java.io.UncheckedIOException(ex);
                    }
                });
            }
        }
    }

    @Test
    void tuChoiDuongDanVuotRaNgoaiThuMuc() throws Exception {
        Path root = Files.createDirectories(thuMucTam.resolve("bien-ban"));
        Files.writeString(thuMucTam.resolve("ngoai.txt"), "khong duoc doc");

        var loi = assertThrows(
                ResponseStatusException.class,
                () -> service.resolve(root, "../ngoai.txt", true));

        assertEquals(HttpStatus.CONFLICT, loi.getStatusCode());
    }

    @Test
    void bao404KhiTepBatBuocTonTaiNhungBiThieu() throws Exception {
        Path root = Files.createDirectories(thuMucTam.resolve("ket-luan"));

        var loi = assertThrows(
                ResponseStatusException.class,
                () -> service.resolve(root, "khong-co.pdf", true));

        assertEquals(HttpStatus.NOT_FOUND, loi.getStatusCode());
        assertTrue(loi.getReason().contains("không còn"));
    }
}
