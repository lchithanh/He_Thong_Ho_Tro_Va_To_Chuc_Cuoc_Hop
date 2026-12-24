package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

class QuyenHoSoAiTest {
    private final ThanhVienCuocHopRepository members = mock(ThanhVienCuocHopRepository.class);
    private final NguoiDungHienTaiService users = mock(NguoiDungHienTaiService.class);
    private final PhanCongXuLyKeHoachService assignments = mock(PhanCongXuLyKeHoachService.class);
    private final QuyenBienBanService service = new QuyenBienBanService(
            members,
            users,
            assignments);

    @Test
    void assignedCanAccessAiWithoutEditPermission() {
        var hop = new CuocHop();
        when(assignments.laThuKyDuocBanGiaoHoSo(hop, 6)).thenReturn(true);
        assertDoesNotThrow(() -> service.kiemTraQuyenHoSoAi(hop, 6));
        assertThrows(ResponseStatusException.class, () -> service.kiemTraQuyenSoan(hop, 6));
    }

    @Test
    void ordinaryMemberDenied() {
        assertEquals(
                403,
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.kiemTraQuyenHoSoAi(new CuocHop(), 17))
                        .getStatusCode()
                        .value());
    }
}
