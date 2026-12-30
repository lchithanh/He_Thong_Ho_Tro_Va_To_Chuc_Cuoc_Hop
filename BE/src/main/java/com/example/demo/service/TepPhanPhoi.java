package com.example.demo.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/** Tạo tệp ngay trong bộ nhớ, không lưu thêm bản sao vào kho hồ sơ. */
final class TepPhanPhoi {
    private TepPhanPhoi() {}

    static byte[] nen(Map<String, byte[]> tep) {
        ByteArrayOutputStream ketQua = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(ketQua)) {
            for (var muc : tep.entrySet()) {
                zip.putNextEntry(new ZipEntry(muc.getKey()));
                zip.write(muc.getValue());
                zip.closeEntry();
            }
        } catch (IOException ex) {
            throw new UncheckedIOException(ex);
        }
        return ketQua.toByteArray();
    }

    record Dong(String ten, String loai, String trangThai) {}

    static byte[] excel(String tieuDe, List<Dong> ds) {
        Map<String, byte[]> tep = new LinkedHashMap<>();
        them(tep, "[Content_Types].xml", """
                <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
                  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
                  <Default Extension="xml" ContentType="application/xml"/>
                  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
                  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
                  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
                </Types>""");
        them(tep, "_rels/.rels", """
                <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
                  <Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
                </Relationships>""");
        them(tep, "xl/workbook.xml", """
                <workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
                          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
                  <sheets><sheet name="Tham gia" sheetId="1" r:id="r1"/>
                  <sheet name="Vắng mặt" sheetId="2" r:id="r2"/></sheets>
                </workbook>""");
        them(tep, "xl/_rels/workbook.xml.rels", """
                <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
                  <Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
                  <Relationship Id="r2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
                </Relationships>""");
        them(tep, "xl/worksheets/sheet1.xml", trang(tieuDe, ds, true));
        them(tep, "xl/worksheets/sheet2.xml", trang(tieuDe, ds, false));
        return nen(tep);
    }

    private static void them(Map<String, byte[]> tep, String ten, String xml) {
        tep.put(ten, xml.getBytes(StandardCharsets.UTF_8));
    }

    private static String trang(String ten, List<Dong> ds, boolean thamGia) {
        StringBuilder xml = new StringBuilder("""
                <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
                  <cols><col min="1" max="1" width="48" customWidth="1"/>
                  <col min="2" max="3" width="24" customWidth="1"/></cols><sheetData>""");
        dong(xml, ten);
        dong(xml, "Họ tên", "Thành phần", "Điểm danh");
        for (Dong n : ds) {
            boolean coMat = "CO_MAT".equals(n.trangThai());
            if (coMat != thamGia) continue;
            String trangThai = "Chưa điểm danh";
            if (coMat) trangThai = "Có mặt";
            else if ("VANG_MAT".equals(n.trangThai())) trangThai = "Vắng mặt";
            dong(xml, n.ten(), n.loai(), trangThai);
        }
        return xml.append("</sheetData></worksheet>").toString();
    }

    // Dùng ô văn bản để Excel không thực thi tên người tham dự như công thức.
    private static void dong(StringBuilder xml, String... cot) {
        xml.append("<row>");
        for (String giaTri : cot) {
            String text = giaTri == null ? "" : giaTri.replaceAll("\\p{Cntrl}", " ");
            xml.append("<c t=\"inlineStr\"><is><t>")
                    .append(text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))
                    .append("</t></is></c>");
        }
        xml.append("</row>");
    }
}
