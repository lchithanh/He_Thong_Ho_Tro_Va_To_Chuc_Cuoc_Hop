package com.example.demo.ai.service;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Semaphore;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

import com.example.demo.ai.client.AiGeminiClient;
import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.ai.dto.AiHoSoPhanTich;
import com.example.demo.ai.dto.AiKetQuaPhanTich;
import com.example.demo.ai.dto.AiNguCanhCuocHop;
import com.example.demo.ai.dto.AiSoLieuTrichXuat;
import com.example.demo.ai.dto.AiYeuCauPhanTich;
import com.example.demo.ai.dto.response.AiXuLyPhanTichResponses.KetQua;
import com.example.demo.ai.prompt.AiPhanTichPrompt;
import com.example.demo.ai.repository.AiKetQuaPhanTichRepository;

/** Điều phối việc phân tích nội dung phiên âm bằng AI. */
@Service
public class AiXuLyPhanTichService {
    private final AiNguonPhienAmService source;
    private final AiNguCanhCuocHopService context;
    private final AiGeminiClient client;
    private final AiGeminiConfig config;
    private final AiKiemTraKetQuaService validator;
    private final AiKetQuaPhanTichRepository repository;
    private final AiKiemTraSoLieuService numbers;
    private final AiDoiChieuService comparison;
    private final ObjectMapper mapper = new ObjectMapper();
    private final Set<Integer> active = ConcurrentHashMap.newKeySet();
    private final Semaphore slots = new Semaphore(2);

    public AiXuLyPhanTichService(
            AiNguonPhienAmService source,
            AiNguCanhCuocHopService context,
            AiGeminiClient client,
            AiGeminiConfig config,
            AiKiemTraKetQuaService validator,
            AiKetQuaPhanTichRepository repository,
            AiKiemTraSoLieuService numbers,
            AiDoiChieuService comparison) {
        this.source = source;
        this.context = context;
        this.client = client;
        this.config = config;
        this.validator = validator;
        this.repository = repository;
        this.numbers = numbers;
        this.comparison = comparison;
    }

    // No transaction is held across the external request.
    /** Phân tích một phiên âm đã chọn và lưu kết quả theo cuộc họp/người dùng. */
    public KetQua phanTich(int hopId, int userId, int paId, int version) {
        AiYeuCauPhanTich input = source.lay(hopId, userId, paId, version);
        AiNguCanhCuocHop snapshot = context.lay(hopId, userId);
        if (!config.enabled()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chức năng AI chưa được bật.");
        }
        if (config.apiKey() == null || config.apiKey().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Chưa cấu hình Gemini API Key.");
        }
        if (!active.add(hopId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Dang phan tich");
        }
        try {
            if (!slots.tryAcquire()) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "AI dang ban");
            }
            try {
                String inputJson = mapper
                        .writeValueAsString(
                                Map.of(
                                                "phienAm",
                                                input,
                                                "nguCanh",
                                                snapshot,
                                                "promptVersion",
                                                AiPhanTichPrompt.VERSION));
                AiGeminiResult result = client
                        .generate(config.analysisModel(),
                                List.of(
                                                Map.of("text", AiPhanTichPrompt.TEXT),
                                                Map.of("text", input.noiDung())));
                tools.jackson.databind.JsonNode envelope;
                try {
                    if (result.text() == null || result.text().length() > 200000) {
                        throw new IllegalArgumentException();
                    }
                    envelope = mapper.readTree(result.text());
                } catch (RuntimeException e) {
                    throw new com.example.demo.ai.exception.AiGeminiException(
                            "Kết quả phân tích AI sai cấu trúc.",
                            0,
                            "AI_RESPONSE_INVALID");
                }
                if (envelope == null
                        || !envelope.isObject()
                        || envelope.size() != 2
                        || !envelope.has("duThao")
                        || !envelope.has("soLieu")) {
                    throw new com.example.demo.ai.exception.AiGeminiException(
                            "Kết quả phân tích AI sai cấu trúc.",
                            0,
                            "AI_RESPONSE_INVALID");
                }
                AiKetQuaPhanTich validated = validator
                        .kiemTra(mapper.writeValueAsString(envelope.get("duThao")));
                AiSoLieuTrichXuat extracted = numbers.kiemTra(mapper.writeValueAsString(envelope.get("soLieu")));
                AiHoSoPhanTich output = new AiHoSoPhanTich(
                        paId,
                        version,
                        AiPhanTichPrompt.VERSION,
                        result.model(),
                        result.promptTokens(),
                        result.outputTokens(),
                        result.totalTokens(),
                        validated,
                        extracted,
                        comparison.doiChieu(extracted, snapshot, validated),
                        "DANG_DIEN_RA".equals(snapshot.trangThai()) ? "TAM_THOI" : "SAU_HOP");
                if (!input.equals(source.lay(hopId, userId, paId, version))) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Phien am da thay doi");
                }
                if (!snapshot.equals(context.lay(hopId, userId))) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Du lieu nghiep vu da thay doi");
                }
                int id = repository
                        .luu(hopId, userId, inputJson, mapper.writeValueAsString(output));
                return new KetQua(id, output);
            } finally {
                slots.release();
            }
        } finally {
            active.remove(hopId);
        }
    }
}
