package com.example.demo.service;

/** Chế độ được khóa trên cuộc bầu, dùng chung cho tất cả vòng và vòng phụ. */
final class QuyTacCheDoBauChon {
    private QuyTacCheDoBauChon() {
    }

    static boolean hopLeKhiTao(String cheDo) {
        return "CONG_KHAI".equals(cheDo) || "AN_DANH".equals(cheDo);
    }

    /** Chỉ trả chi tiết phiếu công khai khi vòng đã chốt hoặc đang chờ phân định. */
    static boolean duocXemPhieuCongKhai(String cheDo, String trangThai) {
        return "CONG_KHAI".equals(cheDo)
                && ("DA_CHOT".equals(trangThai) || "CHO_PHAN_DINH".equals(trangThai));
    }

    static String ten(String cheDo) {
        if ("CONG_KHAI".equals(cheDo)) {
            return "Công khai";
        }
        if ("AN_DANH".equals(cheDo)) {
            return "Bỏ phiếu kín (ẩn danh)";
        }
        return "Dữ liệu lịch sử (không công khai từng phiếu)";
    }
}
