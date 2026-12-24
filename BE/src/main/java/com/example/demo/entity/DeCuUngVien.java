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
@Table(name = "de_cu_ung_vien")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(DeCuUngVien.Khoa.class)
public class DeCuUngVien {
    public record Khoa(Integer ungVienId, Integer nguoiDeCuId) implements Serializable {
    }

    @Id
    @Column(name = "ung_vien_id", nullable = false)
    private Integer ungVienId;

    @Id
    @Column(name = "nguoi_de_cu_id", nullable = false)
    private Integer nguoiDeCuId;

    @Column(name = "thoi_gian", nullable = false, insertable = false, updatable = false)
    private LocalDateTime thoiGian;
}
