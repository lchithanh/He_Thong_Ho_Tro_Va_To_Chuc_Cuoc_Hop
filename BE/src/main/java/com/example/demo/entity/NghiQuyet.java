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
@Table(name = "nghi_quyet")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class NghiQuyet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "nghi_quyet_id", nullable = false)
    private Integer nghiQuyetId;

    @Column(name = "cuoc_hop_id", nullable = false)
    private Integer cuocHopId;

    @Column(name = "nghi_quyet_cha_id")
    private Integer nghiQuyetChaId;

    @Column(name = "cap", nullable = false)
    private Integer cap;

    @Column(name = "tieu_de", nullable = false, length = 255)
    private String tieuDe;

    @Column(name = "noi_dung", nullable = false, columnDefinition = "text")
    private String noiDung;

    @Column(name = "trang_thai", nullable = false, length = 25)
    private String trangThai;

    @Column(name = "ly_do", length = 500)
    private String lyDo;

    @Column(name = "tai_lieu_id")
    private Integer taiLieuId;

    @Column(name = "ngay_cong_bo")
    private LocalDateTime ngayCongBo;
}
