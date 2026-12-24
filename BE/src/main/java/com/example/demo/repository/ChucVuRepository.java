package com.example.demo.repository;

import com.example.demo.entity.ChucVu;
import java.util.List;
import java.util.Optional;
import org.springframework.data.repository.Repository;

public interface ChucVuRepository extends Repository<ChucVu, Integer> {

    Optional<ChucVu> findById(Integer id);

    List<ChucVu> findByTrangThaiOrderByTenChucVuAscIdAsc(String trangThai);
}
