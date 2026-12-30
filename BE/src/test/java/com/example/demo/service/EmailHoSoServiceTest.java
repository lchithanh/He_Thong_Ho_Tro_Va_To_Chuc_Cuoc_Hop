package com.example.demo.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.env.MockEnvironment;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class EmailHoSoServiceTest {
    @Test
    @SuppressWarnings("unchecked")
    void smtpKhongCanUrlCongKhai() {
        ObjectProvider<JavaMailSender> mail = mock(ObjectProvider.class);
        when(mail.getIfAvailable()).thenReturn(mock(JavaMailSender.class));
        MockEnvironment cauHinh = new MockEnvironment()
                .withProperty("app.email.enabled", "true")
                .withProperty("app.mail.from", "ban-to-chuc@example.com")
                .withProperty("app.url-cong-khai", "http://localhost:5173");
        EmailHoSoService service = new EmailHoSoService(mail, cauHinh);
        assertEquals("", service.loiCauHinh());
        cauHinh.setProperty("app.email.enabled", "false");
        assertFalse(service.loiCauHinh().isBlank());
    }

    @Test
    void noiDungEmailChiCoLinkKhiDuocChon() {
        String zip = EmailHoSoService.noiDungThu(7, "Giao ban · Biên bản v1", "", true, true);
        assertTrue(zip.contains("Tệp ZIP đính kèm"));
        assertTrue(zip.contains("Biên bản v1"));
        assertFalse(zip.contains("http"));
        String thongBao = EmailHoSoService.noiDungThu(7, "Giao ban", "", true, false);
        assertFalse(thongBao.contains("Tệp ZIP"));
        assertFalse(thongBao.contains("http"));
        String link = "https://emeeting.example.com/khach";
        String thu = EmailHoSoService.noiDungThu(7, "Giao ban", link, true, false);
        assertTrue(thu.contains(link));
        assertFalse(thu.contains("Tệp ZIP"));
    }
}
