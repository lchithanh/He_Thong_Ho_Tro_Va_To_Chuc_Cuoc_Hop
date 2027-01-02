package com.example.demo.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.BigInteger;
import java.util.List;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableCell;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.apache.poi.xwpf.usermodel.ParagraphAlignment;
import org.apache.poi.xwpf.usermodel.UnderlinePatterns;
import org.apache.poi.wp.usermodel.HeaderFooterType;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTSectPr;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPageSz;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPageMar;

final class XuatWordService {
    private XuatWordService() {}

    static byte[] taoTep(XuatVanBanService.BanIn ban) {
        try (XWPFDocument vanBan = new XWPFDocument();
                ByteArrayOutputStream tep = new ByteArrayOutputStream()) {
            CTSectPr trang = vanBan.getDocument().getBody().addNewSectPr();
            CTPageSz kho = trang.addNewPgSz();
            kho.setW(BigInteger.valueOf(11906));
            kho.setH(BigInteger.valueOf(16838));
            CTPageMar le = trang.addNewPgMar();
            le.setTop(BigInteger.valueOf(1134));
            le.setBottom(BigInteger.valueOf(1134));
            le.setLeft(BigInteger.valueOf(1701));
            le.setRight(BigInteger.valueOf(850));

            bang(vanBan, ban.dau(), 37);
            for (var dong : ban.than()) viet(vanBan.createParagraph(), dong);
            bang(vanBan, ban.ky(), 50);
            XWPFParagraph chanTrang = vanBan.createFooter(HeaderFooterType.DEFAULT).createParagraph();
            chanTrang.setAlignment(ParagraphAlignment.CENTER);
            chanTrang.createRun().setText(ban.trangThai() + " · ");
            chanTrang.getCTP().addNewFldSimple().setInstr("PAGE");
            vanBan.write(tep);
            return tep.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException("Không thể tạo Word.", e);
        }
    }

    private static void bang(XWPFDocument doc, XuatVanBanService.HaiCot cot, int trai) {
        XWPFTable bang = doc.createTable(1, 2);
        bang.setWidth("100%");
        bang.removeBorders();
        var hang = bang.getRow(0);
        hang.setCantSplitRow(true);
        vietCot(hang.getCell(0), cot.trai(), trai);
        vietCot(hang.getCell(1), cot.phai(), 100 - trai);
    }

    private static void vietCot(XWPFTableCell o, List<XuatVanBanService.Dong> ds, int rong) {
        o.setWidth(rong + "%");
        for (int i = 0; i < ds.size(); i++) {
            var doan = i == 0 ? o.getParagraphs().getFirst() : o.addParagraph();
            viet(doan, ds.get(i));
            if (rong == 37 && i == 1) {
                // Tạo đường kẻ riêng để không thu hẹp dòng tên cơ quan.
                var ke = o.addParagraph();
                ke.setIndentationLeft(980);
                ke.setIndentationRight(980);
                ke.setSpacingBetween(1);
                ke.setBorderBottom(org.apache.poi.xwpf.usermodel.Borders.SINGLE);
                ke.createRun().setFontSize(2);
            }
        }
    }

    private static void viet(XWPFParagraph doan, XuatVanBanService.Dong dong) {
        if (dong.luiDau()) doan.setIndentationFirstLine(567);
        doan.setAlignment(switch (dong.canLe()) {
            case "center" -> ParagraphAlignment.CENTER;
            case "right" -> ParagraphAlignment.RIGHT;
            case "justify" -> ParagraphAlignment.BOTH;
            default -> ParagraphAlignment.LEFT;
        });
        doan.setSpacingAfter(100);
        doan.setSpacingBetween(1.25);
        for (XuatVanBanService.Doan chu : dong.doan()) {
            XWPFRun run = doan.createRun();
            run.setFontFamily("Times New Roman");
            run.setFontSize(dong.coChu());
            run.setBold(chu.kieu().contains("b"));
            run.setItalic(chu.kieu().contains("i"));
            run.setStrikeThrough(chu.kieu().contains("s"));
            if (chu.kieu().contains("u")) run.setUnderline(UnderlinePatterns.SINGLE);
            run.setText(chu.noiDung());
        }
    }
}
