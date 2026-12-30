package com.example.demo.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.BigInteger;
import java.util.List;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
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

    static byte[] taoTep(List<XuatVanBanService.Dong> danhSach) {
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

            for (XuatVanBanService.Dong dong : danhSach) {
                XWPFParagraph doan = vanBan.createParagraph();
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
                    run.setFontSize(13);
                    run.setBold(chu.kieu().contains("b"));
                    run.setItalic(chu.kieu().contains("i"));
                    run.setStrikeThrough(chu.kieu().contains("s"));
                    if (chu.kieu().contains("u")) run.setUnderline(UnderlinePatterns.SINGLE);
                    run.setText(chu.noiDung());
                }
            }
            XWPFParagraph chanTrang = vanBan.createFooter(HeaderFooterType.DEFAULT).createParagraph();
            chanTrang.setAlignment(ParagraphAlignment.CENTER);
            chanTrang.getCTP().addNewFldSimple().setInstr("PAGE");
            vanBan.write(tep);
            return tep.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException("Không thể tạo Word.", e);
        }
    }
}
