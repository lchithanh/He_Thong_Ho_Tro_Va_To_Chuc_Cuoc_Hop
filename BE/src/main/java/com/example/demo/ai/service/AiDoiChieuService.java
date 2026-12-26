package com.example.demo.ai.service;

import com.example.demo.ai.dto.*;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
/** Đối chiếu kết quả AI với nội dung nguồn để phát hiện khác biệt cần xác nhận. */
public class AiDoiChieuService {
    /** Tạo danh sách điểm đối chiếu giữa kết quả phân tích và nguồn cuộc họp. */
    public List<AiDoiChieu> doiChieu(
            AiSoLieuTrichXuat ai,
            AiNguCanhCuocHop db,
            AiKetQuaPhanTich draft) {
        var rows = new ArrayList<AiDoiChieu>();
        rows.add(so("tongMoiKhiBatDau", ai.tongMoiKhiBatDau(), db.tongMoiKhiBatDau()));
        rows.add(so("coMatKhiBatDau", ai.coMatKhiBatDau(), db.coMatKhiBatDau()));
        for (String claim : draft.thongTinCanDoiChieu())
            rows.add(new AiDoiChieu("noiDungCanDoiChieu", claim, null, "CAN_XAC_NHAN"));
        for (var result : db.ketQuaDaChot())
            rows
                    .add(
                            new AiDoiChieu(
                                    result.ma(),
                                    null,
                                    result.noiDung(),
                                    "CAN_XAC_NHAN"));
        return List.copyOf(rows);
    }

    static AiDoiChieu so(String field, Integer ai, Integer db) {
        String status = db == null
                ? "KHONG_CO_NGUON"
                : ai == null
                        ? "THIEU_DU_LIEU"
                        : ai.equals(db) ? "KHOP" : "SAI_LECH";
        return new AiDoiChieu(
                field,
                ai == null ? null : ai.toString(),
                db == null ? null : db.toString(),
                status);
    }
}
