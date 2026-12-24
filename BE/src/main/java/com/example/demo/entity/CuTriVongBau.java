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
@Table(name = "cu_tri_vong_bau")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(CuTriVongBau.Khoa.class)
public class CuTriVongBau {
    public record Khoa(Integer vongBauId, Integer nguoiDungId) implements Serializable {
    }

    @Id
    @Column(name = "vong_bau_id", nullable = false)
    private Integer vongBauId;

    @Id
    @Column(name = "nguoi_dung_id", nullable = false)
    private Integer nguoiDungId;

    @Column(name = "da_bo_phieu_kin", nullable = false)
    private Boolean daBoPhieuKin;
}
