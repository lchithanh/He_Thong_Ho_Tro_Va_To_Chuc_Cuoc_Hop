package com.example.demo.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.List;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

/** Một mẫu Excel, hai phạm vi dữ liệu: quản lý và người được phân phối. */
final class XuatExcelService {
    private XuatExcelService() {}

    static byte[] taoTep(String tieuDe, List<TepPhanPhoi.Dong> danhSach, boolean quanLy) {
        List<TepPhanPhoi.Dong> coMat = new ArrayList<>();
        List<TepPhanPhoi.Dong> vangMat = new ArrayList<>();
        List<TepPhanPhoi.Dong> chuaDiemDanh = new ArrayList<>();
        for (TepPhanPhoi.Dong nguoi : danhSach) {

            String trangThai = nguoi.trangThai();

            if ("CO_MAT".equals(trangThai)) {
                coMat.add(nguoi);

            } else if ("VANG_MAT".equals(trangThai)
                    || "VANG_CO_BAO_TRUOC".equals(trangThai)) {

                vangMat.add(nguoi);

            } else {
                chuaDiemDanh.add(nguoi);
            }
        }
        try (Workbook excel = new XSSFWorkbook();
                ByteArrayOutputStream tep = new ByteArrayOutputStream()) {
            CellStyle dam = excel.createCellStyle();
            Font font = excel.createFont();
            font.setBold(true);
            dam.setFont(font);
            Sheet thamGia = taoTrang(excel, "Tham gia", tieuDe, dam, quanLy);
            themMuc(thamGia, "Có mặt", coMat, quanLy, dam);
            Sheet vang = taoTrang(excel, "Vắng mặt", tieuDe, dam, quanLy);
            themMuc(vang, "Vắng mặt", vangMat, quanLy, dam);
            themMuc(vang, "Chưa điểm danh", chuaDiemDanh, quanLy, dam);
            excel.write(tep);
            return tep.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException("Không thể tạo Excel.", e);
        }
    }

    private static Sheet taoTrang(Workbook excel, String ten, String tieuDe, CellStyle dam, boolean quanLy) {
        Sheet sheet = excel.createSheet(ten);
        sheet.setColumnWidth(0, 8 * 256);
        sheet.setColumnWidth(1, 40 * 256);
        sheet.setColumnWidth(2, 20 * 256);
        if (quanLy) {
            sheet.setColumnWidth(3, 40 * 256);
            sheet.setColumnWidth(4, 28 * 256);
            sheet.setColumnWidth(5, 22 * 256);
        } else {
            sheet.setColumnWidth(3, 22 * 256);
        }
        themDong(sheet, dam, tieuDe);
        return sheet;
    }

    private static void themMuc(Sheet sheet, String ten, List<TepPhanPhoi.Dong> ds, boolean quanLy, CellStyle dam) {
        themDong(sheet, dam, ten + " (" + ds.size() + ")");
        if (quanLy) themDong(sheet, dam, "STT", "Họ tên", "Thành phần", "Đơn vị", "Chức vụ", "Điểm danh");
        else themDong(sheet, dam, "STT", "Họ tên", "Thành phần", "Điểm danh");

        int stt = 1;

        for (TepPhanPhoi.Dong nguoi : ds) {

            String trangThai = ten;

            if ("VANG_CO_BAO_TRUOC".equals(nguoi.trangThai())) {
                trangThai = "Vắng có báo trước";
            }

            if (quanLy) {

                themDong(sheet, null,
                        String.valueOf(stt),
                        nguoi.ten(),
                        nguoi.loai(),
                        nguoi.donVi(),
                        nguoi.chucVu(),
                        trangThai);

            } else {

                themDong(sheet, null,
                        String.valueOf(stt),
                        nguoi.ten(),
                        nguoi.loai(),
                        trangThai);
            }

            stt++;
        }
    }

    private static void themDong(Sheet sheet, CellStyle style, String... giaTri) {
        Row dong = sheet.createRow(sheet.getPhysicalNumberOfRows());
        for (int i = 0; i < giaTri.length; i++) {
            Cell o = dong.createCell(i, CellType.STRING);
            o.setCellValue(giaTri[i] == null ? "" : giaTri[i]);
            if (style != null) o.setCellStyle(style);
        }
    }
}
