package com.example.demo.dto.request;

import java.util.List;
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
        @Size(max = 30) List<@Size(max = 2) List<@Size(max = 2000) String>> thongTin) {
}
