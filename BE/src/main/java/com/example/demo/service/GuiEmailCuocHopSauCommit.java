package com.example.demo.service;

import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

import jakarta.annotation.PreDestroy;
import jakarta.mail.MessagingException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

/** Đưa thư vào hàng đợi sau khi lưu thành công và kiểm tra lại hiệu lực của lần gửi. */
@Component
@Profile("gmail")
class GuiEmailCuocHopSauCommit {
    private static final Logger log = LoggerFactory.getLogger(GuiEmailCuocHopSauCommit.class);

    private final JavaMailSender mailSender;
    private final String from;
    private final TrangThaiEmailDoiLich trangThaiDoiLich;
    private final ExecutorService hangDoi = new ThreadPoolExecutor(
            1,
            1,
            0,
            TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(200),
            Thread.ofPlatform().name("email-cuoc-hop-", 0).factory());

    GuiEmailCuocHopSauCommit(
            JavaMailSender mailSender,
            @Value("${spring.mail.username}") String from,
            TrangThaiEmailDoiLich trangThaiDoiLich) {
        this.mailSender = mailSender;
        this.from = from;
        this.trangThaiDoiLich = trangThaiDoiLich;
    }

    @TransactionalEventListener
    public void nhanSauKhiLuu(EmailCanGui email) {
        try {
            hangDoi.execute(
                    () -> {
                        // Lịch có thể đổi lần nữa trong lúc chờ gửi. Bỏ qua email của lần gửi đã
                        // hết hiệu lực.
                        if (email.lanGui() != null
                                && !trangThaiDoiLich.conHieuLuc(email.lanGui())) {
                            return;
                        }
                        guiTungDiaChi(email);
                    });
        } catch (RejectedExecutionException ex) {
            log.warn("Chưa thể xếp email vào hàng đợi cho lịch họp {}", email.lichHopId());
        }
    }

    private boolean gui(EmailCanGui email, String diaChi) {
        try {
            MimeMessageHelper message = new MimeMessageHelper(
                    mailSender.createMimeMessage(),
                    email.tep() != null,
                    "UTF-8");
            message.setValidateAddresses(true);
            message.setFrom(from);
            message.setTo(diaChi);
            message.setSubject(email.chuDe());
            message.setText(email.noiDung());
            if (email.tep() != null) {
                email.tep().dinhKem(message);
            }
            mailSender.send(message.getMimeMessage());
            return true;
        } catch (MailException | MessagingException ex) {
            log
                    .warn(
                            "Không gửi được email cho lịch họp {} ({})",
                            email.lichHopId(),
                            ex.getClass().getSimpleName());
            return false;
        }
    }

    @PreDestroy
    void dongHangDoi() {
        hangDoi.shutdownNow();
    }

    private void guiTungDiaChi(EmailCanGui email) {
        for (String diaChi : email.diaChi()) {
            boolean thanhCong = gui(email, diaChi);
            trangThaiDoiLich.ghiKetQua(email.lanGui(), thanhCong);
        }
    }
}
