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

    @Test
    void haiMauHanhChinhCoBangKyVaLeDoan() throws Exception {
        for (boolean ketLuan : List.of(false, true)) {
            var tt = new XuatVanBanRequest.TheThuc("Cơ quan chủ quản", ketLuan ? "02/TB-HC" : "05/BB-HĐ",
                    "Trần Thị Bình", "Hà Nội", "Chánh văn phòng", "- Phòng Hành chính;\n- Lưu: VT.");
            var yeuCau = new XuatVanBanRequest(ketLuan ? "Kết luận cuộc họp" : "Biên bản cuộc họp",
                    "Triển khai kế hoạch chuyển đổi số năm 2027", "I. NỘI DUNG\nThống nhất triển khai hệ thống quản lý cuộc họp điện tử trong quý I năm 2027.",
                    "Bản nháp", "Phòng Hành chính", "Nguyễn Văn An", "ngày 05 tháng 01 năm 2027", null, tt);
            byte[] docx = service.taoBanSao(yeuCau, "docx");
            byte[] pdf = service.taoBanSao(yeuCau, "pdf");
            try (var word = new XWPFDocument(new ByteArrayInputStream(docx))) {
                assertEquals(2, word.getTables().size());
                assertTrue(word.getTables().getFirst().getText().contains(tt.soKyHieu()));
                var ky = word.getTables().getLast().getRow(0);
                assertEquals(2, ky.getTableCells().size());
                assertTrue(ky.getCell(0).getText().contains(ketLuan ? "Nơi nhận" : tt.thuKy()));
                assertTrue(ky.getCell(1).getText().contains("Nguyễn Văn An"));
                assertTrue(word.getParagraphs().stream().anyMatch(p -> p.getIndentationFirstLine() == 567));
            }
            var reader = new PdfReader(pdf);
            try {
                String trang = new PdfTextExtractor(reader).getTextFromPage(1);
                assertTrue(trang.contains(ketLuan ? "THÔNG BÁO" : "BIÊN BẢN"));
                assertTrue(trang.contains("Nguyễn Văn An"));
            } finally {
                reader.close();
            }
        }
    }
}
