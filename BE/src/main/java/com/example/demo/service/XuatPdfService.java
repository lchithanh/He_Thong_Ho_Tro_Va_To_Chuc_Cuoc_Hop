package com.example.demo.service;

import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.HeaderFooter;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfWriter;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;

final class XuatPdfService {
    private XuatPdfService() {}

    static byte[] taoTep(List<XuatVanBanService.Dong> danhSach) {
        try (InputStream font = XuatPdfService.class.getResourceAsStream("/fonts/LiberationSerif-Regular.ttf")) {
            if (font == null) throw new IOException("Thiếu font PDF.");
            BaseFont fontGoc = BaseFont.createFont("LiberationSerif-Regular.ttf",
                    BaseFont.IDENTITY_H, BaseFont.EMBEDDED, true, font.readAllBytes(), null);
            ByteArrayOutputStream tep = new ByteArrayOutputStream();
            Document vanBan = new Document(PageSize.A4, 85, 43, 57, 57);
            PdfWriter.getInstance(vanBan, tep);
            HeaderFooter chanTrang = new HeaderFooter(new Phrase(""), true);
            chanTrang.setAlignment(Element.ALIGN_CENTER);
            chanTrang.setBorder(Rectangle.NO_BORDER);
            vanBan.setFooter(chanTrang);
            vanBan.open();
            try {
                for (XuatVanBanService.Dong dong : danhSach) {
                    Paragraph doan = new Paragraph(17);
                    doan.setAlignment(switch (dong.canLe()) {
                        case "center" -> Element.ALIGN_CENTER;
                        case "right" -> Element.ALIGN_RIGHT;
                        case "justify" -> Element.ALIGN_JUSTIFIED;
                        default -> Element.ALIGN_LEFT;
                    });
                    doan.setSpacingAfter(5);
                    for (XuatVanBanService.Doan chu : dong.doan()) {
                        int kieu = Font.NORMAL;
                        if (chu.kieu().contains("b")) kieu |= Font.BOLD;
                        if (chu.kieu().contains("i")) kieu |= Font.ITALIC;
                        if (chu.kieu().contains("u")) kieu |= Font.UNDERLINE;
                        if (chu.kieu().contains("s")) kieu |= Font.STRIKETHRU;
                        doan.add(new Chunk(chu.noiDung().isEmpty() ? " " : chu.noiDung(), new Font(fontGoc, 13, kieu)));
                    }
                    vanBan.add(doan);
                }
            } finally {
                vanBan.close();
            }
            return tep.toByteArray();
        } catch (IOException | DocumentException e) {
            throw new IllegalStateException("Không thể tạo PDF.", e);
        }
    }
}
