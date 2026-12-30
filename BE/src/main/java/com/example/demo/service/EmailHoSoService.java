package com.example.demo.service;

import java.util.Map;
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

    String loiCauHinh() {
        if (!cauHinh.getProperty("app.email.enabled", Boolean.class, false)) {
            return "Chức năng gửi email đang tắt trên máy chủ.";
        }
        if (mail.getIfAvailable() == null || nguoiGui().isBlank()) {
            return "Máy chủ chưa cấu hình gửi email.";
        }
        return "";
    }

    public KetQua guiTungNguoi(PhanPhoiHoSoService.DotGui dot, Map<String, Boolean> ketQua) {
        List<String> loi = new ArrayList<>();
        int daGui = 0;
        for (PhanPhoiHoSoService.Thu thu : dot.thu()) {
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
            helper.setText(noiDungThu(id, tieuDe, link, khach, zip != null), false);
            if (zip != null) {
                helper.addAttachment("HoSoCuocHop_" + id + ".zip", new ByteArrayResource(zip), "application/zip");
            }
            sender.send(thu);
            return true;
        } catch (MailException | MessagingException | IllegalArgumentException ex) {
            return false;
        }
    }

    static String noiDungThu(int id, String tieuDe, String link, boolean khach, boolean kemZip) {
        StringBuilder noiDung = new StringBuilder("Kính gửi anh/chị,\n\n");
        noiDung.append("Bạn đã được cấp quyền xem hồ sơ cuộc họp: ")
                .append(tieuDe).append(" (#").append(id).append(").\n");
        if (link != null && !link.isBlank()) {
            noiDung.append(khach
                    ? "Vui lòng đăng nhập cổng khách để xem hồ sơ đã được chia sẻ.\n"
                    : "Vui lòng đăng nhập eMeeting để xem hồ sơ cuộc họp.\n");
            noiDung.append(link).append("\n");
        }
        if (kemZip) {
            noiDung.append("Tệp ZIP đính kèm gồm văn bản đã cấp và danh sách điểm danh tại thời điểm gửi.\n");
        } else if (link == null || link.isBlank()) {
            noiDung.append(khach
                    ? "Bạn có thể đăng nhập cổng khách để xem hồ sơ khi truy cập được hệ thống.\n"
                    : "Bạn có thể đăng nhập eMeeting để xem hồ sơ.\n");
        }
        noiDung.append("\nTrân trọng,\nBan tổ chức cuộc họp");
        return noiDung.toString();
    }
}
