package com.example.demo.service;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import static org.junit.jupiter.api.Assertions.*;

class TepDieuChinhVanBanServiceTest {
    @Test
    void chapNhanPdfVaDocx() throws Exception {
        byte[] pdf = "%PDF-1.7\ncontent\n%%EOF\n".getBytes(StandardCharsets.US_ASCII);
        assertArrayEquals(
                pdf,
                TepDieuChinhVanBanService
                        .kiemTra(new MockMultipartFile("tep", "a.pdf", "application/pdf", pdf)));
        var out = new ByteArrayOutputStream();
        try (var zip = new ZipOutputStream(out)) {
            for (String name : new String[] { "[Content_Types].xml", "word/document.xml" }) {
                zip.putNextEntry(new ZipEntry(name));
                zip.write("<xml/>".getBytes(StandardCharsets.UTF_8));
                zip.closeEntry();
            }
        }
        byte[] docx = out.toByteArray();
        assertArrayEquals(
                docx,
                TepDieuChinhVanBanService
                        .kiemTra(new MockMultipartFile("tep", "a.docx", "", docx)));
    }

    @Test
    void chanTepKhongHopLe() {
        for (String ten : new String[] { "a.exe", "../a.pdf", "a.docx", "a.pdf", "a.doc" })
            assertThrows(
                    ResponseStatusException.class,
                    () -> TepDieuChinhVanBanService
                            .kiemTra(
                                    new MockMultipartFile("tep", ten, "", new byte[] { 1, 2, 3 })));
    }

    @Test
    void docLichSuCuChuaCoTep() {
        var ds = LichSuVanBanPhatHanh.doc("""
                [{"phienBan":1,"thaoTac":"PHAT_HANH","lyDo":null,"tieuDe":"A","noiDung":"B","nguoiDungId":1,"hoTen":"Lan","thoiDiem":"2026-12-18"}]
                """);
        assertEquals(1, ds.size());
        assertNull(ds.getFirst().tep());
    }
}
