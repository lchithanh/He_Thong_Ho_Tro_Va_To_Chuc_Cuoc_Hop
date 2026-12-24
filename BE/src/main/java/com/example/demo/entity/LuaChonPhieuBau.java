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
@Table(name = "lua_chon_phieu_bau")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(LuaChonPhieuBau.Khoa.class)
public class LuaChonPhieuBau {
    public record Khoa(Integer vongBauId, String maPhieu, Integer ungVienId) implements Serializable {
    }

    @Id
    @Column(name = "vong_bau_id", nullable = false)
    private Integer vongBauId;

    @Column(name = "nguoi_bo_phieu_id")
    private Integer nguoiBoPhieuId;

    @Id
    @Column(name = "ung_vien_id", nullable = false)
    private Integer ungVienId;

    @Id
    @Column(name = "ma_phieu", nullable = false, columnDefinition = "char(36)")
    private String maPhieu;
}
