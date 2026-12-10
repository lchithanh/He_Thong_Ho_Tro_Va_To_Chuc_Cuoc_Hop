package com.example.demo.dto.response;

public record NguoiCoTheMoiResponse(
        Integer nguoiDungId,
        String hoTen,
        String tenPhongBan,
        String chucVu,
        boolean thuocNhomThamDu, boolean trungLich
) {
    public NguoiCoTheMoiResponse(Integer nguoiDungId, String hoTen, String tenPhongBan, String chucVu, boolean thuocNhomThamDu) {
        this(nguoiDungId, hoTen, tenPhongBan, chucVu, thuocNhomThamDu, false);
    }
    public NguoiCoTheMoiResponse(Integer nguoiDungId, String hoTen, String tenPhongBan, String chucVu) {
        this(nguoiDungId, hoTen, tenPhongBan, chucVu, false, false);
    }
}