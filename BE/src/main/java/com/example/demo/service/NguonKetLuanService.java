package com.example.demo.service;

import com.example.demo.dto.response.GhiChuCuocHopResponses.GhiChu;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses.GoiY;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

// Chỉ xử lý dữ liệu đã được TroLyVanBanService kiểm tra quyền.
final class NguonKetLuanService {
    private static final Pattern LAP_KY_TU = Pattern.compile("(?iu)(.)\\1{7,}");

    private NguonKetLuanService() {
    }

    static String layGhiChuDaChot(List<GhiChu> danhSach) {
        List<String> cacDong = new ArrayList<>();
        for (GhiChu ghiChu : danhSach) {
            String noiDung = ghiChu.noiDungChot();
            if (noiDung != null && !noiDung.isBlank()) {
                cacDong.add("[GC-" + ghiChu.ghiChuId() + "] " + noiDung);
            }
        }
        return String.join("\n", cacDong);
    }

    static boolean coGhiChuBatThuong(List<GhiChu> danhSach) {
        for (GhiChu ghiChu : danhSach) {
            String noiDung = ghiChu.noiDungChot();
            if (noiDung != null && LAP_KY_TU.matcher(noiDung.strip()).find()) {
                return true;
            }
        }
        return false;
    }

    static String ghepNguon(String ghiChu, List<GoiY> danhSach) {
        if (ghiChu.isBlank() && danhSach.isEmpty()) {
            return "";
        }
        StringBuilder nguon = new StringBuilder("NỘI DUNG CÓ CĂN CỨ\n");
        nguon.append(ghiChu).append("\n\nKẾT QUẢ ĐÃ CHỐT");
        for (GoiY muc : danhSach) {
            nguon.append("\n\n[").append(muc.ma()).append("] ").append(muc.noiDung());
            if (!muc.canhBao().isEmpty()) {
                nguon.append("\nCần kiểm tra: ").append(String.join("; ", muc.canhBao()));
            }
        }
        return nguon.toString().strip();
    }

    static String duLieuGuiAi(String bienBan, String nguon, List<GoiY> danhSach) {
        // Chỉ rút gọn phần trùng khớp hoàn toàn. Không loại hai phiên cùng tiêu đề.
        for (GoiY muc : danhSach) {
            bienBan = bienBan.replace(muc.noiDung(), "[Xem " + muc.ma() + "]");
        }
        return (bienBan + "\n\n" + nguon).strip();
    }

    static String themKetQuaGoc(String noiDung, List<GoiY> danhSach) {
        if (danhSach.isEmpty()) {
            return noiDung;
        }
        // DoiChieuKetLuanService cần đúng một khối chuẩn cho mỗi phiên, kể cả lịch sử.
        StringBuilder vanBan = new StringBuilder(noiDung);
        vanBan.append("\n\nKẾT QUẢ BIỂU QUYẾT VÀ BẦU CHỌN KÈM THEO");
        for (GoiY muc : danhSach) {
            vanBan.append("\n\n").append(muc.noiDung());
        }
        return vanBan.toString();
    }
}
