package com.example.demo.dto.response;

import java.time.LocalDateTime;
import java.util.List;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TienDoVanBan;

/** Chỉ dữ liệu hiển thị danh sách; không chứa nội dung văn bản hoặc tệp. */
public record HoSoSauHopResponse(int id, String tieuDe, String ma, boolean dieuHanh, boolean laChuTri,
        String chuTri, String thuKy, LocalDateTime ketThuc, List<TienDoVanBan> vanBan) {
}
