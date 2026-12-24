package com.example.demo.entity;

import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Embeddable
@Getter
@NoArgsConstructor
public class LanGiamTyLeThamDu {
    @Column(name = "thoi_diem", nullable = false)
    private LocalDateTime thoiDiem;
    @Column(name = "co_mat_truoc", nullable = false)
    private int coMatTruoc;
    @Column(name = "tong_moi_truoc", nullable = false)
    private int tongMoiTruoc;
    @Column(name = "co_mat", nullable = false)
    private int coMat;
    @Column(name = "tong_moi", nullable = false)
    private int tongMoi;
    @Column(name = "nguong", nullable = false)
    private int nguong;
    @Column(name = "nguoi_ghi_nhan_id", nullable = false)
    private Integer nguoiGhiNhanId;

    public LanGiamTyLeThamDu(
            LocalDateTime thoiDiem,
            int coMatTruoc,
            int tongMoiTruoc,
            int coMat,
            int tongMoi,
            int nguong,
            Integer nguoiGhiNhanId) {
        this.thoiDiem = thoiDiem;
        this.coMatTruoc = coMatTruoc;
        this.tongMoiTruoc = tongMoiTruoc;
        this.coMat = coMat;
        this.tongMoi = tongMoi;
        this.nguong = nguong;
        this.nguoiGhiNhanId = nguoiGhiNhanId;
    }
}
