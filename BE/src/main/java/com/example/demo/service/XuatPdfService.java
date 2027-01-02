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
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.draw.LineSeparator;
import java.nio.file.Files;
import java.nio.file.Path;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;

final class XuatPdfService {
    private XuatPdfService() {}

    static byte[] taoTep(XuatVanBanService.BanIn ban) {
        try (InputStream font = XuatPdfService.class.getResourceAsStream("/fonts/LiberationSerif-Regular.ttf")) {
            if (font == null) throw new IOException("Thiếu font PDF.");
            // Ưu tiên bản Times New Roman do máy chủ cấp, không phân phối lại phông thương mại.
            Path times = Path.of(System.getenv().getOrDefault("EM_TIMES_FONT", "C:/Windows/Fonts/times.ttf"));
            byte[] duLieu = Files.isRegularFile(times) ? Files.readAllBytes(times) : font.readAllBytes();
            BaseFont fontGoc = BaseFont.createFont("vanban.ttf",
                    BaseFont.IDENTITY_H, BaseFont.EMBEDDED, false, duLieu, null);
            ByteArrayOutputStream tep = new ByteArrayOutputStream();
            Document vanBan = new Document(PageSize.A4, 85, 43, 57, 57);
            PdfWriter.getInstance(vanBan, tep);
            HeaderFooter chanTrang = new HeaderFooter(new Phrase(ban.trangThai() + " · ", new Font(fontGoc, 10)), true);
            chanTrang.setAlignment(Element.ALIGN_CENTER);
            chanTrang.setBorder(Rectangle.NO_BORDER);
            vanBan.setFooter(chanTrang);
            vanBan.open();
            try {
                vanBan.add(bang(ban.dau(), 37, fontGoc));
                for (var dong : ban.than()) vanBan.add(viet(dong, fontGoc));
                vanBan.add(bang(ban.ky(), 50, fontGoc));
            } finally {
                vanBan.close();
            }
            return tep.toByteArray();
        } catch (IOException | DocumentException e) {
            throw new IllegalStateException("Không thể tạo PDF.", e);
        }
    }

    private static PdfPTable bang(XuatVanBanService.HaiCot cot, int trai, BaseFont font) {
        PdfPTable bang = new PdfPTable(new float[]{trai, 100 - trai});
        bang.setWidthPercentage(100);
        bang.setKeepTogether(true);
        bang.setSpacingAfter(10);
        bang.addCell(o(cot.trai(), font, trai == 37));
        bang.addCell(o(cot.phai(), font, false));
        return bang;
    }

    private static PdfPCell o(List<XuatVanBanService.Dong> ds, BaseFont font, boolean coQuan) {
        PdfPCell o = new PdfPCell();
        o.setBorder(Rectangle.NO_BORDER);
        for (int i = 0; i < ds.size(); i++) {
            o.addElement(viet(ds.get(i), font));
            if (coQuan && i == 1) o.addElement(new LineSeparator(0.6f, 40, null, Element.ALIGN_CENTER, 3));
        }
        return o;
    }

    private static Paragraph viet(XuatVanBanService.Dong dong, BaseFont fontGoc) {
        Paragraph doan = new Paragraph(dong.coChu() * 1.25f);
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
            doan.add(new Chunk(chu.noiDung().isEmpty() ? " " : chu.noiDung(), new Font(fontGoc, dong.coChu(), kieu)));
        }
        if (dong.luiDau()) doan.setFirstLineIndent(28.35f);
        return doan;
    }
}
