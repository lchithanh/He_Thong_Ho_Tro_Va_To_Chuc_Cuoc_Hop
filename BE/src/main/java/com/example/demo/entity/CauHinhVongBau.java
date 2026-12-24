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
@Table(name = "cau_hinh_vong_bau")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(CauHinhVongBau.Khoa.class)
public class CauHinhVongBau {
    public record Khoa(Integer cuocBauId, Integer soVong) implements Serializable {
    }

    @Id
    @Column(name = "cuoc_bau_id", nullable = false)
    private Integer cuocBauId;

    @Id
    @Column(name = "so_vong", nullable = false)
    private Integer soVong;

    @Column(name = "so_nguoi_duoc_chon", nullable = false)
    private Integer soNguoiDuocChon;

    @Column(name = "so_lua_chon_moi_phieu", nullable = false)
    private Integer soLuaChonMoiPhieu;

    @Column(name = "kieu_lua_chon", nullable = false, length = 16)
    private String kieuLuaChon;
}
