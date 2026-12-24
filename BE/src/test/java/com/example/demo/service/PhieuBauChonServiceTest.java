package com.example.demo.service;

import com.example.demo.repository.PhieuBauChonRepository;
import com.example.demo.repository.PhieuBauRepository;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.server.ResponseStatusException;
import org.mockito.ArgumentCaptor;
import java.util.List;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

class PhieuBauChonServiceTest {
    @Test
    void phieuKinChiGhiNguoiTrongBienNhan() {
        var jdbc = mock(JdbcClient.class);
        var bienNhan = mock(JdbcClient.StatementSpec.class, RETURNS_SELF);
        var phieu = mock(JdbcClient.StatementSpec.class, RETURNS_SELF);
        var luaChon = mock(JdbcClient.StatementSpec.class, RETURNS_SELF);
        when(jdbc.sql(contains("UPDATE cu_tri_vong_bau"))).thenReturn(bienNhan);
        when(jdbc.sql(contains("INSERT INTO phieu_bau "))).thenReturn(phieu);
        when(jdbc.sql(contains("INSERT INTO lua_chon_phieu_bau "))).thenReturn(luaChon);
        when(bienNhan.update()).thenReturn(1);
        new PhieuBauChonService(new PhieuBauChonRepository(jdbc), mock(PhieuBauRepository.class))
                .luuPhieu(7, 99, List.of(4, 5), "AN_DANH");
        verify(bienNhan).params(7, 99);
        var ma = ArgumentCaptor.forClass(String.class);
        verify(phieu).params(eq(7), ma.capture());
        assertDoesNotThrow(() -> UUID.fromString(ma.getValue()));
        verify(luaChon).params(7, ma.getValue(), 4);
        verify(luaChon).params(7, ma.getValue(), 5);
        verify(jdbc).sql(contains("VALUES (?, ?, NULL, NULL)"));
    }

    @Test
    void bienNhanDaSuDungKhongTaoThemPhieuKin() {
        var jdbc = mock(JdbcClient.class);
        var bienNhan = mock(JdbcClient.StatementSpec.class, RETURNS_SELF);
        when(jdbc.sql(contains("UPDATE cu_tri_vong_bau"))).thenReturn(bienNhan);
        when(bienNhan.update()).thenReturn(0);
        assertThrows(
                ResponseStatusException.class,
                () -> new PhieuBauChonService(new PhieuBauChonRepository(jdbc), mock(PhieuBauRepository.class))
                        .luuPhieu(7, 99, List.of(4), "AN_DANH"));
        verify(jdbc, never()).sql(contains("INSERT INTO"));
    }

    @Test
    void phieuCongKhaiGiuDanhTinhVaMaPhieu() {
        var jdbc = mock(JdbcClient.class);
        var phieu = mock(JdbcClient.StatementSpec.class, RETURNS_SELF);
        var luaChon = mock(JdbcClient.StatementSpec.class, RETURNS_SELF);
        when(jdbc.sql(contains("INSERT INTO phieu_bau "))).thenReturn(phieu);
        when(jdbc.sql(contains("INSERT INTO lua_chon_phieu_bau "))).thenReturn(luaChon);
        new PhieuBauChonService(new PhieuBauChonRepository(jdbc), mock(PhieuBauRepository.class))
                .luuPhieu(7, 99, List.of(4), "CONG_KHAI");
        var ma = ArgumentCaptor.forClass(String.class);
        verify(phieu).params(eq(7), ma.capture(), eq(99));
        verify(luaChon).params(7, ma.getValue(), 99, 4);
        verify(jdbc, never()).sql(contains("UPDATE cu_tri_vong_bau"));
    }
}
