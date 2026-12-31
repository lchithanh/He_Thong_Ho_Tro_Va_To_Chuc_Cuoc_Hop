package com.example.demo.config;

import java.io.IOException;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.nio.file.Files;
import java.nio.file.Path;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Profile;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@Profile("deploy")
public class TheoDoiBoNhoDeploy {

    private static final Logger log = LoggerFactory.getLogger(TheoDoiBoNhoDeploy.class);
    private static final long MIB = 1024L * 1024;

    @EventListener(ApplicationReadyEvent.class)
    public void ghiKhiKhoiDong() {
        ghiBoNho();
    }

    @Scheduled(initialDelay = 60000, fixedDelay = 60000)
    public void ghiBoNho() {
        MemoryMXBean boNho = ManagementFactory.getMemoryMXBean();
        long heap = boNho.getHeapMemoryUsage().getUsed() / MIB;
        long heapMax = boNho.getHeapMemoryUsage().getMax() / MIB;
        long nonHeap = boNho.getNonHeapMemoryUsage().getUsed() / MIB;

        // Cgroup v2, sau đó thử v1; không có số liệu thì ghi n/a.
        String container = docMiB("/sys/fs/cgroup/memory.current",
                "/sys/fs/cgroup/memory/memory.usage_in_bytes");
        String gioiHan = docMiB("/sys/fs/cgroup/memory.max",
                "/sys/fs/cgroup/memory/memory.limit_in_bytes");

        log.info("DEPLOY_MEMORY heap={}/{} MiB nonHeap={} MiB container={}/{} MiB",
                heap, heapMax, nonHeap, container, gioiHan);
    }

    private String docMiB(String duongDanV2, String duongDanV1) {
        for (String duongDan : new String[] {duongDanV2, duongDanV1}) {
            try {
                String noiDung = Files.readString(Path.of(duongDan)).trim();
                if ("max".equals(noiDung)) {
                    return "unlimited";
                }
                return Long.toString(Long.parseLong(noiDung) / MIB);
            } catch (IOException | NumberFormatException | SecurityException ex) {
                // Không để lỗi đọc thông số ảnh hưởng tới nghiệp vụ.
            }
        }
        return "n/a";
    }
}
