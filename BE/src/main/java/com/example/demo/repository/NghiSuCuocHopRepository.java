package com.example.demo.repository;

import com.example.demo.entity.NghiSuCuocHop;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface NghiSuCuocHopRepository extends JpaRepository<NghiSuCuocHop, Integer> {
    List<NghiSuCuocHop> findByCuocHopIdOrderByThuTuAsc(Integer cuocHopId);
    Optional<NghiSuCuocHop> findByNghiSuIdAndCuocHopId(Integer nghiSuId, Integer cuocHopId);
    boolean existsByCuocHopIdAndTrangThai(Integer cuocHopId, String trangThai);
}
