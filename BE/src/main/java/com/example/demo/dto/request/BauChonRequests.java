package com.example.demo.dto.request;

import java.util.List;

public final class BauChonRequests {
    private BauChonRequests() {
    }

    public record CauHinhVong(int soNguoiDuocChon, int soLuaChonMoiPhieu, String kieuLuaChon) {
        public CauHinhVong(int soNguoiDuocChon, int soLuaChonMoiPhieu) {
            this(soNguoiDuocChon, soLuaChonMoiPhieu, "EXACT_N");
        }

        public CauHinhVong {
            if (kieuLuaChon == null)
                kieuLuaChon = "EXACT_N";
        }
    }

    public record CauHinhDeCu(
            boolean choDeCu,
            int gioiHanDeCu,
            String kieuDeCu,
            List<Integer> cuTriIds) {
    }

    public record NguoiDeCu(Integer nguoiDungId, String hoTen, String donVi, String chucVu) {
    }
}
