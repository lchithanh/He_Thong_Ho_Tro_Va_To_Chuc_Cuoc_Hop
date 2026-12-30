package com.example.demo.service;

import com.example.demo.dto.request.XuatVanBanRequest;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;

import static org.junit.jupiter.api.Assertions.*;

class XuatVanBanServiceTest {
    private final XuatVanBanService service = new XuatVanBanService();
    private final XuatVanBanRequest mau = new XuatVanBanRequest(
            "Biên bản cuộc họp", "Họp thử", "[center] [fmt:biu]Chủ trì[/fmt] [GC-12] **Kết luận**\nMA_HOP_2027",
            "Bản nháp", null, null, null, null);

    @Test
    void wordA4VaDinhDang() throws Exception {
        try (XWPFDocument word = new XWPFDocument(new ByteArrayInputStream(service.taoBanSao(mau, "docx")))) {
            String xml = word.getDocument().xmlText();
            assertTrue(xml.contains("11906"));
            assertTrue(xml.contains("16838"));
            assertTrue(xml.contains("1701"));
            assertTrue(xml.contains("Times New Roman"));
            assertTrue(xml.contains("Chủ trì"));
            assertTrue(xml.contains("MA_HOP_2027"));
            assertFalse(xml.contains("[fmt:"));
            assertTrue(word.getFooterList().size() > 0);
        }
    }

    @Test
    void pdfCoTiengVietVaKhoA4() throws Exception {
        byte[] file = service.taoBanSao(mau, "pdf");
        assertEquals("%PDF-", new String(file, 0, 5, StandardCharsets.US_ASCII));
        PdfReader reader = new PdfReader(file);
        try {
            assertEquals(595, reader.getPageSize(1).getWidth(), 1);
            assertEquals(842, reader.getPageSize(1).getHeight(), 1);
            assertTrue(new PdfTextExtractor(reader).getTextFromPage(1).contains("Kết luận"));
        } finally {
            reader.close();
        }
    }

    @Test
    void excelRutGonKhongLoDonViVaKhongTaoCongThuc() throws Exception {
        List<TepPhanPhoi.Dong> ds = List.of(
                new TepPhanPhoi.Dong("=Lan", "Nội bộ", "CO_MAT", "Đơn vị A", "Chức vụ A"),
                new TepPhanPhoi.Dong("An", "Nội bộ", "VANG_MAT"),
                new TepPhanPhoi.Dong("Bình", "Khách mời", null));
        try (XSSFWorkbook excel = new XSSFWorkbook(new ByteArrayInputStream(XuatExcelService.taoTep("Họp", ds, false)))) {
            assertEquals(2, excel.getNumberOfSheets());
            assertEquals("Điểm danh", excel.getSheetAt(0).getRow(2).getCell(3).getStringCellValue());
            assertEquals("=Lan", excel.getSheetAt(0).getRow(3).getCell(1).getStringCellValue());
            assertEquals("Chưa điểm danh (1)", excel.getSheetAt(1).getRow(4).getCell(0).getStringCellValue());
        }
        try (XSSFWorkbook excel = new XSSFWorkbook(new ByteArrayInputStream(XuatExcelService.taoTep("Họp", ds, true)))) {
            assertEquals("Đơn vị A", excel.getSheetAt(0).getRow(3).getCell(3).getStringCellValue());
        }
    }
}
