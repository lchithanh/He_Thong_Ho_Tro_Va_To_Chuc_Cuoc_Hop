package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Arrays;
import tools.jackson.databind.ObjectMapper;

/** Lịch sử hậu phát hành riêng với lịch sử soạn/trình duyệt. Không ghi đè bản gốc. */
public final class LichSuVanBanPhatHanh {
    private static final ObjectMapper JSON = new ObjectMapper();
    private LichSuVanBanPhatHanh() {}

    public record Tep(Integer taiLieuId, String tenTep, String sha256) {}

    public record Lan(int phienBan, String thaoTac, String lyDo, String tieuDe,
            String noiDung, Integer nguoiDungId, String hoTen, String thoiDiem, Tep tep) {
        // Giữ tương thích các mốc cũ và các thao tác không kèm tệp.
        public Lan(int phienBan, String thaoTac, String lyDo, String tieuDe,
                String noiDung, Integer nguoiDungId, String hoTen, String thoiDiem) {
            this(phienBan, thaoTac, lyDo, tieuDe, noiDung, nguoiDungId, hoTen, thoiDiem, null);
        }
    }

    public record HieuLuc(String tieuDe, String noiDung, String trangThai, int phienBan, List<Lan> lichSu) {}

    public static List<Lan> doc(String duLieu) {
        if (duLieu == null || duLieu.isBlank()) return List.of();
        return List.copyOf(Arrays.asList(JSON.readValue(duLieu, Lan[].class)));
    }

    public static HieuLuc xem(String tieuDe, String noiDung, String duLieu) {
        var ds = doc(duLieu);
        if (ds.isEmpty()) return new HieuLuc(tieuDe, noiDung, "HIEN_HANH", 1, ds);
        var moi = ds.getLast();
        boolean thuHoi = "THU_HOI".equals(moi.thaoTac());
        return new HieuLuc(moi.tieuDe(), thuHoi ? null : moi.noiDung(),
                thuHoi ? "DA_THU_HOI" : "HIEN_HANH", moi.phienBan(), ds);
    }

    static String ghiPhatHanhLanDau(String duLieu, String tieuDe, String noiDung, LocalDateTime ngay,
            Integer nguoiId, String hoTen) {
        if (!doc(duLieu).isEmpty()) return duLieu;
        return JSON.writeValueAsString(List.of(new Lan(1, "PHAT_HANH", null, tieuDe, noiDung,
                nguoiId, hoTen, ngay == null ? null : ngay.toString())));
    }

    static String ghi(String duLieu, String tieuDeGoc, String noiDungGoc, LocalDateTime ngayPhatHanh,
            Integer nguoiPhatHanhId, String tenNguoiPhatHanh, Lan moi) {
        List<Lan> ds = new ArrayList<>(doc(duLieu));
        if (ds.isEmpty()) ds.add(new Lan(1, "PHAT_HANH", null, tieuDeGoc, noiDungGoc,
                nguoiPhatHanhId, tenNguoiPhatHanh, ngayPhatHanh == null ? null : ngayPhatHanh.toString()));
        ds.add(moi);
        return JSON.writeValueAsString(ds);
    }
}
