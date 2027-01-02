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
    private static final Pattern CAN_LE = Pattern.compile("^\\[(left|center|right|justify)\\] ");
    private static final Pattern DINH_DANG = Pattern.compile(
            "\\[fmt:([bius]{1,4})\\](.*?)\\[/fmt\\]|\\*\\*([^*]+)\\*\\*|(?<![\\p{L}\\p{N}])_([^_]+)_(?![\\p{L}\\p{N}])|~~([^~]+)~~");

    record Doan(String noiDung, String kieu) {}
    record Dong(String canLe, List<Doan> doan, int coChu, boolean luiDau) {}
    record HaiCot(List<Dong> trai, List<Dong> phai) {}
    record BanIn(HaiCot dau, List<Dong> than, HaiCot ky, String trangThai) {}

    public byte[] taoBanSao(XuatVanBanRequest mau, String kieu) {
        BanIn ban = chuanBiNoiDung(mau);
        if ("docx".equals(kieu)) return XuatWordService.taoTep(ban);
        if ("pdf".equals(kieu)) return XuatPdfService.taoTep(ban);
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Định dạng xuất không được hỗ trợ.");
    }

    private BanIn chuanBiNoiDung(XuatVanBanRequest mau) {
        boolean ketLuan = text(mau.tenLoai()).toLowerCase(Locale.ROOT).contains("kết luận");
        var tt = mau.theThuc() != null ? mau.theThuc()
                : new XuatVanBanRequest.TheThuc("", "", "", "", "", "");
        String loai = ketLuan ? "THÔNG BÁO" : "BIÊN BẢN";
        String ten = text(mau.tieuDe()).replaceFirst("(?iu)^Biên bản cuộc họp:\\s*", "");
        String noiDung = text(mau.noiDung()).strip();
        // Bỏ đúng các nhãn do mẫu AI cũ thêm vào, giữ nguyên nội dung người dùng.
        if (!ketLuan) {
            noiDung = noiDung.replaceFirst("(?iu)^BIÊN BẢN CUỘC HỌP\\R", "")
                    .replaceFirst("(?iu)(?:IV\\. XÁC NHẬN\\R)?Chủ trì cuộc họp\\h+Thư ký cuộc họp$", "").strip();
        }
        var than = new ArrayList<Dong>();
        than.add(giua(loai, "b", 14));
        if (!ten.isBlank() && !ten.equalsIgnoreCase(loai)) than.add(giua(ten, "b", 14));
        if (mau.thongTin() != null) {
            for (var muc : mau.thongTin()) {
                if (muc != null && muc.size() == 2 && !text(muc.get(1)).isBlank()) {
                    than.add(dong(text(muc.get(0)) + ": " + muc.get(1), "left", ""));
                }
            }
        }
        String[] dong = noiDung.split("\\R", -1);
        for (int i = 0; i < dong.length; i++) {
            String cau = dong[i];
            if (i == 0 && (cau.equalsIgnoreCase(loai) || cau.equalsIgnoreCase(ten))) continue;
            boolean muc = (cau.startsWith("**") && cau.endsWith("**")) || cau.matches("^[IVX]+\\. .+") || cau.startsWith("## ");
            than.add(tachDong(cau.replaceFirst("^## ", ""), muc));
        }
        return new BanIn(dauTrang(mau, tt, ketLuan), than, chuKy(mau, tt, ketLuan),
                "BẢN SAO NỘI DUNG · " + text(mau.trangThai()));
    }

    private HaiCot dauTrang(XuatVanBanRequest mau, XuatVanBanRequest.TheThuc tt, boolean ketLuan) {
        String so = macDinh(tt.soKyHieu(), ketLuan ? "…/TB-…" : "…/BB-…");
        var trai = List.of(
                giua(macDinh(tt.chuQuan(), "TÊN CƠ QUAN CHỦ QUẢN").toUpperCase(Locale.ROOT), "", 12),
                giua(macDinh(mau.tenCoQuan(), "TÊN CƠ QUAN, ĐƠN VỊ").toUpperCase(Locale.ROOT), "b", 12),
                giua("Số: " + so, "", 13));
        var phai = new ArrayList<Dong>();
        phai.add(giua("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", "b", 12));
        phai.add(giua("Độc lập - Tự do - Hạnh phúc", "bu", 13));
        if (ketLuan) {
            String ngay = macDinh(mau.ngayPhatHanh(), "ngày … tháng … năm …");
            phai.add(giua(macDinh(tt.diaDanh(), "…") + ", " + ngay, "i", 13));
        }
        return new HaiCot(trai, phai);
    }

    private HaiCot chuKy(XuatVanBanRequest mau, XuatVanBanRequest.TheThuc tt, boolean ketLuan) {
        var trai = new ArrayList<Dong>();
        if (ketLuan) {
            trai.add(dong("Nơi nhận:", "left", "bi"));
            for (String noi : macDinh(tt.noiNhan(), "- Như trên;\n- Lưu: VT, …").split("\\R")) {
                trai.add(dong(noi, "left", ""));
            }
        } else {
            trai.addAll(oKy("THƯ KÝ", tt.thuKy()));
        }
        String chucDanh = ketLuan ? macDinh(tt.chucDanh(), "CHỨC DANH NGƯỜI KÝ") : "CHỦ TRÌ";
        return new HaiCot(trai, oKy(chucDanh, mau.tenNguoiKy()));
    }

    private List<Dong> oKy(String chucDanh, String ten) {
        return List.of(giua(chucDanh.toUpperCase(Locale.ROOT), "b", 13),
                giua("(Ký, ghi rõ họ tên)", "i", 12), giua(" ", "", 13), giua(" ", "", 13),
                giua(macDinh(ten, "…"), "b", 13));
    }

    private String macDinh(String giaTri, String thayThe) {
        return text(giaTri).isBlank() ? thayThe : giaTri.strip();
    }

    private Dong giua(String chu, String kieu, int coChu) {
        return new Dong("center", List.of(new Doan(chu, kieu)), coChu, false);
    }

    Dong tachDong(String noiDung, boolean tieuDe) {
        Matcher can = CAN_LE.matcher(noiDung);
        String canLe = tieuDe ? "left" : "justify";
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
        return new Dong(canLe, ds, 13, !tieuDe && canLe.equals("justify"));
    }

    private Dong dong(String chu, String canLe, String kieu) {
        return new Dong(canLe, List.of(new Doan(chu, kieu)), 13, false);
    }

    private String text(String chu) {
        return chu == null ? "" : chu;
    }
}
