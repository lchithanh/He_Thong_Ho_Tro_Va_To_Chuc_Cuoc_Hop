package com.example.demo.service;

import java.util.Map;
import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.KetQua;
import java.nio.charset.StandardCharsets;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.core.env.Environment;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailHoSoService {
    private final ObjectProvider<JavaMailSender> mail;
    private final Environment cauHinh;

    private String nguoiGui() {
        return cauHinh.getProperty("app.mail.from", cauHinh.getProperty("spring.mail.username", "")).strip();
    }

    String loiCauHinh(String diaChi) {
        if (!cauHinh.getProperty("app.email.enabled", Boolean.class, false)) {
            return "Chức năng gửi email đang tắt trên máy chủ.";
        }
        String host = URI.create(diaChi).getHost();
        if ("localhost".equalsIgnoreCase(host) || "127.0.0.1".equals(host)) {
            return "Cần đặt APP_URL_CONG_KHAI thành địa chỉ HTTPS để gửi liên kết qua email.";
        }
        if (mail.getIfAvailable() == null || nguoiGui().isBlank()) {
            return "Máy chủ chưa cấu hình gửi email.";
        }
        return "";
    }

    public KetQua guiTungNguoi(PhanPhoiHoSoService.DotGui dot, Map<String, Boolean> ketQua) {
        List<String> loi = new ArrayList<>();
        int daGui = 0;
        for (var thu : dot.thu()) {
            boolean ok = gui(dot.id(), dot.tieuDe() + " · " + dot.vanBan(),
                    thu.email(), thu.url(), thu.khach(), dot.zip());
            ketQua.put(thu.ma(), ok);
            if (ok) {
                daGui++;
            } else {
                loi.add(thu.ten());
            }
        }
        return new KetQua(dot.soThongBao(), daGui, loi);
    }

    // Gửi từng thư riêng, không để lộ địa chỉ của những người còn lại.
    boolean gui(int id, String tieuDe, String diaChi, String link, boolean khach, byte[] zip) {
        try {
            JavaMailSender sender = mail.getObject();
            MimeMessage thu = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(thu, zip != null, StandardCharsets.UTF_8.name());
            helper.setValidateAddresses(true);
            helper.setFrom(nguoiGui());
            helper.setTo(diaChi);
            helper.setSubject("[eMeeting] Hồ sơ cuộc họp #" + id);
            String huongDan = khach
                    ? "Vui lòng đăng nhập cổng khách, chọn cuộc họp và mở tài liệu đã được chia sẻ."
                    : "Vui lòng đăng nhập eMeeting để xem hồ sơ cuộc họp.";
            helper.setText("Kính gửi anh/chị,\n\n" + tieuDe + " (#" + id + ")\n"
                    + huongDan + "\n" + link + "\n\n"
                    + (zip == null ? "" : "Tệp ZIP gồm văn bản được gửi và danh sách điểm danh tại thời điểm gửi.\n")
                    + "Trân trọng,\nBan tổ chức cuộc họp", false);
            if (zip != null) {
                helper.addAttachment("HoSoCuocHop_" + id + ".zip", new ByteArrayResource(zip), "application/zip");
            }
            sender.send(thu);
            return true;
        } catch (MailException | MessagingException | IllegalArgumentException ex) {
            return false;
        }
    }
}
