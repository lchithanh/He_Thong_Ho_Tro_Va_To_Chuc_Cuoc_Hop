package com.example.demo.dto.response;

import com.example.demo.service.LichSuVanBanPhatHanh;
import java.time.LocalDateTime;
import java.util.List;

public final class HoSoPhongHopResponses {
    private HoSoPhongHopResponses() {
    }

    public record TaiLieu(
            Integer taiLieuId,
            String ten,
            String dinhDang,
            Long dungLuongByte,
            String nguoiTaiLen,
            LocalDateTime ngayTaiLen,
            String duongDan,
            String ghiChu) {
    }

    public record VanBan(
            String tieuDe,
            String noiDung,
            String trangThai,
            boolean coTheXem,
            List<TaiLieu> taiLieu,
            LichSuVanBanPhatHanh.HieuLuc hieuLuc) {
    }

    public record HoSo(
            String noiDungDuKien,
            List<TaiLieu> keHoach,
            List<NghiQuyetResponses.Muc> nghiQuyet,
            List<TaiLieu> chiaSe,
            VanBan bienBan,
            VanBan ketLuan,
            boolean coTheTaiLen,
            boolean duocQuanLyHoSo) {
        public HoSo(String noiDungDuKien, List<TaiLieu> keHoach, List<NghiQuyetResponses.Muc> nghiQuyet,
                List<TaiLieu> chiaSe, VanBan bienBan, VanBan ketLuan, boolean coTheTaiLen) {
            this(noiDungDuKien, keHoach, nghiQuyet, chiaSe, bienBan, ketLuan, coTheTaiLen, false);
        }
    }
}
