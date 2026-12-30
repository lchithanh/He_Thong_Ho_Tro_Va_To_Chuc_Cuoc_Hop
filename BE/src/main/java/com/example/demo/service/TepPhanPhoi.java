package com.example.demo.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/** Tạo tệp ngay trong bộ nhớ, không lưu thêm bản sao vào kho hồ sơ. */
final class TepPhanPhoi {
    private TepPhanPhoi() {}

    static byte[] nen(Map<String, byte[]> tep) {
        ByteArrayOutputStream ketQua = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(ketQua)) {
            for (Map.Entry<String, byte[]> muc : tep.entrySet()) {
                zip.putNextEntry(new ZipEntry(muc.getKey()));
                zip.write(muc.getValue());
                zip.closeEntry();
            }
        } catch (IOException ex) {
            throw new UncheckedIOException(ex);
        }
        return ketQua.toByteArray();
    }

    record Dong(String ten, String loai, String trangThai, String donVi, String chucVu) {
        Dong(String ten, String loai, String trangThai) {
            this(ten, loai, trangThai, "", "");
        }
    }

}
