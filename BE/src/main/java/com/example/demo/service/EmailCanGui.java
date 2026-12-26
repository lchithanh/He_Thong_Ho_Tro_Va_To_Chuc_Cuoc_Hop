package com.example.demo.service;

import java.util.List;

import com.example.demo.model.TrangThaiEmailDoiLichModel;

/** Sự kiện gửi thư sau khi giao dịch hoàn tất. */
record EmailCanGui(
        Integer lichHopId,
        List<String> diaChi,
        String chuDe,
        String noiDung,
        TepThuMoi tep,
        TrangThaiEmailDoiLichModel.LanGui lanGui) {
    /** Thư mời thông thường không gắn với lần gửi thông báo dời lịch. */
    EmailCanGui(
            Integer lichHopId,
            List<String> diaChi,
            String chuDe,
            String noiDung,
            TepThuMoi tep) {
        this(lichHopId, diaChi, chuDe, noiDung, tep, null);
    }
}
