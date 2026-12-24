package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ai_ghi_am_cuoc_hop")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AiGhiAmCuocHop {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ghi_am_id", nullable = false)
    private Integer ghiAmId;

    @Column(name = "cuoc_hop_id", nullable = false)
    private Integer cuocHopId;

    @Column(name = "nguoi_tao_id", nullable = false)
    private Integer nguoiTaoId;

    @Column(name = "ten_file", nullable = false, length = 255)
    private String tenFile;

    @Column(name = "khoa_luu_tru", nullable = false, length = 255)
    private String khoaLuuTru;

    @Column(name = "mime_type", nullable = false, length = 80)
    private String mimeType;

    @Column(name = "dung_luong_byte", nullable = false)
    private Long dungLuongByte;

    @Column(name = "thoi_luong_ms")
    private Long thoiLuongMs;

    @Column(name = "dong_y_gui_ai_luc")
    private LocalDateTime dongYGuiAiLuc;

    @Column(name = "ngay_tao", nullable = false, insertable = false, updatable = false)
    private LocalDateTime ngayTao;
}
