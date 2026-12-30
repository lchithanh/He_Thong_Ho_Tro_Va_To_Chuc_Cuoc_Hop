package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.example.demo.dto.response.PhanPhoiHoSoResponses.LanCap;
import tools.jackson.databind.ObjectMapper;

/** Lịch sử hậu phát hành riêng với lịch sử soạn/trình duyệt. Không ghi đè bản gốc. */
public final class LichSuVanBanPhatHanh {
    private static final ObjectMapper JSON = new ObjectMapper();

    private LichSuVanBanPhatHanh() {
    }

    public record Tep(Integer taiLieuId, String tenTep, String sha256) {
    }

    /** PDF chính thức, tách khỏi tệp quyết định điều chỉnh/thu hồi. */
    public record PdfChinhThuc(Tep tep, String nguoiTai, String ngayTai) {
    }

    public record Lan(
            int phienBan,
            String thaoTac,
            String lyDo,
            String tieuDe,
            String noiDung,
            Integer nguoiDungId,
            String hoTen,
            String thoiDiem,
            Tep tep,
            PdfChinhThuc pdfChinhThuc,
            Set<Integer> nguoiNhan, Map<String, LanCap> phanPhoi) {
        public Lan(int phienBan, String thaoTac, String lyDo, String tieuDe, String noiDung,
                Integer nguoiDungId, String hoTen, String thoiDiem, Tep tep, PdfChinhThuc pdf) {
            this(phienBan, thaoTac, lyDo, tieuDe, noiDung, nguoiDungId, hoTen, thoiDiem, tep, pdf, null, null);
        }

        Lan voiQuyen(Set<Integer> ds, Map<String, LanCap> cap) {
            return new Lan(phienBan, thaoTac, lyDo, tieuDe, noiDung, nguoiDungId,
                    hoTen, thoiDiem, tep, pdfChinhThuc, ds, cap);
        }

        public Lan(
                int phienBan,
                String thaoTac,
                String lyDo,
                String tieuDe,
                String noiDung,
                Integer nguoiDungId,
                String hoTen,
                String thoiDiem,
                Tep tep) {
            this(phienBan, thaoTac, lyDo, tieuDe, noiDung, nguoiDungId, hoTen, thoiDiem, tep, null);
        }

        // Giữ tương thích các mốc cũ và các thao tác không kèm tệp.
        public Lan(
                int phienBan,
                String thaoTac,
                String lyDo,
                String tieuDe,
                String noiDung,
                Integer nguoiDungId,
                String hoTen,
                String thoiDiem) {
            this(phienBan, thaoTac, lyDo, tieuDe, noiDung, nguoiDungId, hoTen, thoiDiem, null);
        }
    }

    public record HieuLuc(
            String tieuDe,
            String noiDung,
            String trangThai,
            int phienBan,
            List<Lan> lichSu,
            boolean duocTaiZip) {
        public HieuLuc(String tieuDe, String noiDung, String trangThai, int phienBan, List<Lan> lichSu) {
            this(tieuDe, noiDung, trangThai, phienBan, lichSu, false);
        }
    }

    public static List<Lan> doc(String duLieu) {
        if (duLieu == null || duLieu.isBlank()) {
            return List.of();
        }
        return List.copyOf(Arrays.asList(JSON.readValue(duLieu, Lan[].class)));
    }

    // Bản phát hành đầu tiên ở hồ sơ cũ có thể chưa có lịch sử.
    static boolean conHieuLuc(String lichSu) {
        List<Lan> cacLan = doc(lichSu);
        return cacLan.isEmpty() || !"THU_HOI".equals(cacLan.getLast().thaoTac());
    }

    // Quyền phân phối được quản lý ở QuyenPhanPhoiService.
    // Hai trường nguoiNhan/phanPhoi trong Lan chỉ giữ để đọc lịch sử JSON cũ.
    public static HieuLuc xem(String tieuDe, String noiDung, String duLieu) {
        List<Lan> danhSach = new ArrayList<>();
        for (Lan lan : doc(duLieu)) danhSach.add(lan.voiQuyen(null, null));
        if (danhSach.isEmpty()) {
            return new HieuLuc(tieuDe, noiDung, "HIEN_HANH", 1, danhSach);
        }
        Lan moi = danhSach.getLast();
        boolean thuHoi = "THU_HOI".equals(moi.thaoTac());
        return new HieuLuc(
                moi.tieuDe(),
                thuHoi ? null : moi.noiDung(),
                thuHoi ? "DA_THU_HOI" : "HIEN_HANH",
                moi.phienBan(),
                danhSach);
    }

    static String ghiPhatHanhLanDau(
            String duLieu,
            String tieuDe,
            String noiDung,
            LocalDateTime ngay,
            Integer nguoiId,
            String hoTen) {
        if (!doc(duLieu).isEmpty()) {
            return duLieu;
        }
        return JSON
                .writeValueAsString(
                        List.of(
                                        new Lan(
                                                1,
                                                "PHAT_HANH",
                                                null,
                                                tieuDe,
                                                noiDung,
                                                nguoiId,
                                                hoTen,
                                                ngay == null ? null : ngay.toString())));
    }

    /** Bổ sung PDF vào đúng mốc hiện hành, không tăng phiên bản hay ghi đè tệp cũ. */
    static String ganPdfChinhThuc(
            String duLieu,
            String tieuDe,
            String noiDung,
            LocalDateTime ngayPhatHanh,
            int phienBan,
            PdfChinhThuc pdf) {
        ArrayList<Lan> danhSach = new ArrayList<>(
                doc(ghiPhatHanhLanDau(duLieu, tieuDe, noiDung, ngayPhatHanh, null, null)));
        Lan moc = danhSach.getLast();
        if (moc.phienBan() != phienBan
                || "THU_HOI".equals(moc.thaoTac())
                || moc.pdfChinhThuc() != null) {
            throw new IllegalStateException(
                    "Không thể ghi đè PDF hoặc gắn PDF vào phiên bản không hiện hành");
        }
        danhSach.set(
                        danhSach.size() - 1,
                        new Lan(
                                moc.phienBan(),
                                moc.thaoTac(),
                                moc.lyDo(),
                                moc.tieuDe(),
                                moc.noiDung(),
                                moc.nguoiDungId(),
                                moc.hoTen(),
                                moc.thoiDiem(),
                                moc.tep(),
                                pdf, moc.nguoiNhan(), moc.phanPhoi()));
        return JSON.writeValueAsString(danhSach);
    }

    static String ghi(
            String duLieu,
            String tieuDeGoc,
            String noiDungGoc,
            LocalDateTime ngayPhatHanh,
            Integer nguoiPhatHanhId,
            String tenNguoiPhatHanh,
            Lan moi) {
        List<Lan> danhSach = new ArrayList<>(doc(duLieu));
        if (danhSach.isEmpty()) {
            danhSach.add(
                            new Lan(
                                    1,
                                    "PHAT_HANH",
                                    null,
                                    tieuDeGoc,
                                    noiDungGoc,
                                    nguoiPhatHanhId,
                                    tenNguoiPhatHanh,
                                    ngayPhatHanh == null ? null : ngayPhatHanh.toString()));
        }
        danhSach.add(moi);
        return JSON.writeValueAsString(danhSach);
    }
}
