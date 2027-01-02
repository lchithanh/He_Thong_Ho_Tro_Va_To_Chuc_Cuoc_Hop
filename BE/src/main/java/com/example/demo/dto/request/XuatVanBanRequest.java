package com.example.demo.dto.request;

import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;

/** Dữ liệu người dùng đang xem hoặc đang soạn, chỉ dùng để tạo bản sao. */
public record XuatVanBanRequest(
        @Size(max = 200) String tenLoai,
        @Size(max = 1000) String tieuDe,
        @Size(max = 500000) String noiDung,
        @Size(max = 200) String trangThai,
        @Size(max = 500) String tenCoQuan,
        @Size(max = 500) String tenNguoiKy,
        @Size(max = 50) String ngayPhatHanh,
        @Size(max = 30) List<@Size(max = 2) List<@Size(max = 2000) String>> thongTin,
        @Valid TheThuc theThuc) {
    public record TheThuc(
            @Size(max = 200) String chuQuan,
            @Size(max = 80) String soKyHieu,
            @Size(max = 200) String thuKy,
            @Size(max = 200) String diaDanh,
            @Size(max = 200) String chucDanh,
            @Size(max = 1000) String noiNhan) {}

    // Bản sao trong ZIP và các yêu cầu cũ không có thông tin thể thức bổ sung.
    public XuatVanBanRequest(String loai, String ten, String noiDung, String trangThai,
            String coQuan, String nguoiKy, String ngay, List<List<String>> thongTin) {
        this(loai, ten, noiDung, trangThai, coQuan, nguoiKy, ngay, thongTin, null);
    }
}
