package com.example.demo.service;

import java.util.List;
import com.example.demo.repository.NhatKyDoiLichRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import com.example.demo.dto.response.LichHopResponses.NhatKyDoiLich;

/** Tra cứu lịch sử dời lịch trong phạm vi mà người yêu cầu được phép xem. */
@Service
@RequiredArgsConstructor
public class NhatKyDoiLichService {
    private final NhatKyDoiLichRepository truyVanNhatKyDoiLich;

    List<NhatKyDoiLich> layNhatKy(Integer nguoiDungId) {
        return truyVanNhatKyDoiLich.layNhatKy(nguoiDungId);
    }
}
