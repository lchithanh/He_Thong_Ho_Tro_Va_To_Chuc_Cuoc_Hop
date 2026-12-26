package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.dto.response.LichHopResponses.NhatKyDoiLich;
import com.example.demo.repository.NhatKyDoiLichRepository;

import lombok.RequiredArgsConstructor;

/** Tra cứu lịch sử dời lịch trong phạm vi mà người yêu cầu được phép xem. */
@Service
@RequiredArgsConstructor
public class NhatKyDoiLichService {
    private final NhatKyDoiLichRepository truyVanNhatKyDoiLich;

    /** Tra cứu lịch sử dời lịch trong phạm vi cuộc họp được phép xem. */
    List<NhatKyDoiLich> layNhatKy(Integer nguoiDungId) {
        return truyVanNhatKyDoiLich.layNhatKy(nguoiDungId);
    }
}
