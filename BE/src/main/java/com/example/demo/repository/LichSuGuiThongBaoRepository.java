package com.example.demo.repository;

import com.example.demo.entity.LichSuGuiThongBao;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface LichSuGuiThongBaoRepository extends Repository<LichSuGuiThongBao, Long> {

    @Query("""
            SELECT COUNT(e) > 0 FROM LichSuGuiThongBao e
            WHERE e.suKien = 'DOI_LICH' AND e.lichHopId = :lich AND e.loai = :loai AND e.nguoiNhanId = :nd
              AND e.lanGui = :lan AND e.trangThai = 'CHO_GUI'
            """)
    boolean conHieuLuc(
            @Param("lich") Integer lich,
            @Param("loai") String loai,
            @Param("nd") Integer nd,
            @Param("lan") Integer lan);
}
