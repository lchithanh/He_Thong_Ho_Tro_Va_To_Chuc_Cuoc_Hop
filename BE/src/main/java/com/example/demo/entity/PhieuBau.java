package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "phieu_bau")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(PhieuBau.Khoa.class)
public class PhieuBau {
    public record Khoa(Integer vongBauId, String maPhieu) implements Serializable {
    }

    @Id
    @Column(name = "vong_bau_id", nullable = false)
    private Integer vongBauId;

    @Column(name = "nguoi_bo_phieu_id")
    private Integer nguoiBoPhieuId;

    @Column(name = "thoi_gian_gui", insertable = false, updatable = false)
    private LocalDateTime thoiGianGui;

    @Id
    @Column(name = "ma_phieu", nullable = false, columnDefinition = "char(36)")
    private String maPhieu;
}
