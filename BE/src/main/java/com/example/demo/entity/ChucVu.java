package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "chuc_vu")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ChucVu {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @Column(name = "ma_chuc_vu", nullable = false, length = 50)
    private String maChucVu;

    @Column(name = "ten_chuc_vu", nullable = false, length = 150)
    private String tenChucVu;

    @Column(name = "trang_thai", nullable = false, length = 20)
    private String trangThai;
}
