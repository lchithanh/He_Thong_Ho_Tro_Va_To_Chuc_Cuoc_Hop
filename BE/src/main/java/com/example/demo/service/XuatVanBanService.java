package com.example.demo.service;

import com.example.demo.dto.request.XuatVanBanRequest;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/** Chuẩn bị nội dung chung cho Word và PDF. Không phát hành hoặc ký văn bản. */
@Service
public class XuatVanBanService {
    private static final Pattern CAN_LE = Pattern.compile("^\\[(center|right|justify)\\] ");
    private static final Pattern DINH_DANG = Pattern.compile(
            "\\[fmt:([bius]{1,4})\\](.*?)\\[/fmt\\]|\\*\\*([^*]+)\\*\\*|(?<![\\p{L}\\p{N}])_([^_]+)_(?![\\p{L}\\p{N}])|~~([^~]+)~~");

    record Doan(String noiDung, String kieu) {}
    record Dong(String canLe, List<Doan> doan) {}

    public byte[] taoBanSao(XuatVanBanRequest mau, String kieu) {
        List<Dong> danhSach = chuanBiNoiDung(mau);
        if ("docx".equals(kieu)) return XuatWordService.taoTep(danhSach);
        if ("pdf".equals(kieu)) return XuatPdfService.taoTep(danhSach);
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Định dạng xuất không được hỗ trợ.");
    }

    List<Dong> chuanBiNoiDung(XuatVanBanRequest mau) {
        List<Dong> danhSach = new ArrayList<>();
        String loai = text(mau.tenLoai()).toUpperCase(Locale.ROOT);
        if (loai.isBlank()) loai = "VĂN BẢN CUỘC HỌP";
        String noiDung = text(mau.noiDung()).strip();
        String[] cacDong = noiDung.split("\\R", -1);
        boolean coTieuDe = cacDong[0].strip().equalsIgnoreCase(loai);

        danhSach.add(dong("BẢN SAO NỘI DUNG · " + text(mau.trangThai()), "center", ""));
        if (!text(mau.tenCoQuan()).isBlank()) {
            danhSach.add(dong(mau.tenCoQuan().toUpperCase(Locale.ROOT), "center", "b"));
        }
        danhSach.add(dong("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", "center", "b"));
        danhSach.add(dong("Độc lập - Tự do - Hạnh phúc", "center", "b"));
        if (!text(mau.ngayPhatHanh()).isBlank()) {
            danhSach.add(dong("Ngày phát hành: " + mau.ngayPhatHanh(), "center", ""));
        }
        if (!coTieuDe) {
            danhSach.add(dong(loai, "center", "b"));
            if (!text(mau.tieuDe()).isBlank() && !loai.equalsIgnoreCase(mau.tieuDe().strip())) {
                danhSach.add(dong(mau.tieuDe(), "center", "b"));
            }
        }
        if (mau.thongTin() != null) {
            for (List<String> muc : mau.thongTin()) {
                if (muc != null && muc.size() == 2 && !text(muc.get(1)).isBlank()) {
                    danhSach.add(dong(text(muc.get(0)) + ": " + muc.get(1), "left", ""));
                }
            }
        }
        for (int i = 0; i < cacDong.length; i++) {
            danhSach.add(tachDong(cacDong[i], coTieuDe && i == 0));
        }
        if (!noiDung.matches("(?is).*Chủ trì cuộc họp\\s+Thư ký cuộc họp.*")) {
            danhSach.add(dong("Chủ trì cuộc họp (vị trí ký)", "right", "b"));
            if (!text(mau.tenNguoiKy()).isBlank()) {
                danhSach.add(dong(mau.tenNguoiKy(), "right", ""));
            }
        }
        return danhSach;
    }

    Dong tachDong(String noiDung, boolean tieuDe) {
        Matcher can = CAN_LE.matcher(noiDung);
        String canLe = tieuDe ? "center" : "left";
        if (can.find()) {
            canLe = can.group(1);
            noiDung = noiDung.substring(can.end());
        }
        List<Doan> ds = new ArrayList<>();
        Matcher mau = DINH_DANG.matcher(noiDung);
        int viTri = 0;
        while (mau.find()) {
            if (mau.start() > viTri) ds.add(new Doan(noiDung.substring(viTri, mau.start()), tieuDe ? "b" : ""));
            String kieu;
            String chu;
            if (mau.group(1) != null) {
                kieu = mau.group(1);
                chu = mau.group(2);
            } else if (mau.group(3) != null) {
                kieu = "b";
                chu = mau.group(3);
            } else if (mau.group(4) != null) {
                kieu = "i";
                chu = mau.group(4);
            } else {
                kieu = "s";
                chu = mau.group(5);
            }
            ds.add(new Doan(chu, tieuDe ? kieu + "b" : kieu));
            viTri = mau.end();
        }
        if (viTri < noiDung.length() || ds.isEmpty()) {
            ds.add(new Doan(noiDung.substring(viTri), tieuDe ? "b" : ""));
        }
        return new Dong(canLe, ds);
    }

    private Dong dong(String chu, String canLe, String kieu) {
        return new Dong(canLe, List.of(new Doan(chu, kieu)));
    }

    private String text(String chu) {
        return chu == null ? "" : chu;
    }
}
