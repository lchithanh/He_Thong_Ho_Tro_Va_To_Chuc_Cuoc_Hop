package com.example.demo.ai.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.ai.dto.*;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses;

/** Đối chiếu kết quả AI với nội dung nguồn để phát hiện khác biệt cần xác nhận. */
@Service
public class AiDoiChieuService {
    /** Tạo danh sách điểm đối chiếu giữa kết quả phân tích và nguồn cuộc họp. */
    public List<AiDoiChieu> doiChieu(
            AiSoLieuTrichXuat ai,
            AiNguCanhCuocHop db,
            AiKetQuaPhanTich draft) {
        List<AiDoiChieu> cacMucDoiChieu = new ArrayList<>();
        cacMucDoiChieu.add(so("tongMoiKhiBatDau", ai.tongMoiKhiBatDau(), db.tongMoiKhiBatDau()));
        cacMucDoiChieu.add(so("coMatKhiBatDau", ai.coMatKhiBatDau(), db.coMatKhiBatDau()));
        for (String noiDung : draft.thongTinCanDoiChieu()) {
            cacMucDoiChieu.add(new AiDoiChieu("noiDungCanDoiChieu", noiDung, null, "CAN_XAC_NHAN"));
        }
        for (GoiYKetQuaBienBanResponses.GoiY ketQua : db.ketQuaDaChot()) {
            cacMucDoiChieu.add(new AiDoiChieu(ketQua.ma(), null, ketQua.noiDung(), "CAN_XAC_NHAN"));
        }
        return List.copyOf(cacMucDoiChieu);
    }

    static AiDoiChieu so(String field, Integer ai, Integer db) {
        // Thiếu nguồn đối chiếu khác với trường hợp AI bỏ sót một số liệu đã có.
        String status;
        if (db == null) {
            status = "KHONG_CO_NGUON";
        } else if (ai == null) {
            status = "THIEU_DU_LIEU";
        } else {
            status = ai.equals(db) ? "KHOP" : "SAI_LECH";
        }
        return new AiDoiChieu(
                field,
                ai == null ? null : ai.toString(),
                db == null ? null : db.toString(),
                status);
    }
}
