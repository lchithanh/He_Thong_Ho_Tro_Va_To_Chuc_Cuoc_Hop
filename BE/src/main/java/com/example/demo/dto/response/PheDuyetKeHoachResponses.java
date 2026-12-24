package com.example.demo.dto.response;

public final class PheDuyetKeHoachResponses {
    private PheDuyetKeHoachResponses() {
    }

    public record DoiChieuLanTrinh(
            String trangThai,
            ChiTietKeHoachPheDuyetResponse truoc,
            ChiTietKeHoachPheDuyetResponse sau,
            String lyDoTraLai,
            String nguoiTraLai,
            String giaiTrinh) {
    }
}
