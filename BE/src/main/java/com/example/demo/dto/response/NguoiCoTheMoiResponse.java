package com.example.demo.dto.response;

public record NguoiCoTheMoiResponse(
        Integer nguoiDungId,
        String hoTen,
        String tenPhongBan,
        String chucVu,
        boolean thuocNhomThamDu,
        boolean trungLich,
        String loaiThamDuDeXuat) {
    public NguoiCoTheMoiResponse(
            Integer nguoiDungId,
            String hoTen,
            String tenPhongBan,
            String chucVu,
            boolean thuocNhomThamDu,
            boolean trungLich) {
        this(nguoiDungId, hoTen, tenPhongBan, chucVu, thuocNhomThamDu, trungLich, null);
    }

    public NguoiCoTheMoiResponse(
            Integer nguoiDungId,
            String hoTen,
            String tenPhongBan,
            String chucVu,
            boolean thuocNhomThamDu) {
        this(nguoiDungId, hoTen, tenPhongBan, chucVu, thuocNhomThamDu, false, null);
    }

    public NguoiCoTheMoiResponse(
            Integer nguoiDungId,
            String hoTen,
            String tenPhongBan,
            String chucVu) {
        this(nguoiDungId, hoTen, tenPhongBan, chucVu, false, false, null);
    }
}
