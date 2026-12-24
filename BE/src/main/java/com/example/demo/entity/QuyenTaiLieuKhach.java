package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.io.Serializable;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "quyen_tai_lieu_khach")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(QuyenTaiLieuKhach.Khoa.class)
public class QuyenTaiLieuKhach {
    public record Khoa(Integer khachMoiCuocHopId, Integer taiLieuId) implements Serializable {
    }

    @Id
    @Column(name = "khach_moi_cuoc_hop_id", nullable = false)
    private Integer khachMoiCuocHopId;

    @Id
    @Column(name = "tai_lieu_id", nullable = false)
    private Integer taiLieuId;
}
