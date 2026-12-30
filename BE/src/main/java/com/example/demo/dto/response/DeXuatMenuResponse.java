package com.example.demo.dto.response;

import com.example.demo.dto.response.DeXuatCuocHopResponse.PhanHoiKeHoach;

/** Thông tin tối thiểu để điều hướng và đếm việc của người đang đăng nhập. */
public record DeXuatMenuResponse(Integer cuocHopId, Integer nguoiChuTriId, String trangThai,
        String buocXuLyHienTai, Integer yeuCauBanGiaoId, boolean duocLapKeHoach, boolean duocToChuc,
        Integer yeuCauChoGuiCapTrenId, PhanHoiKeHoach phanHoiKeHoach) {}
