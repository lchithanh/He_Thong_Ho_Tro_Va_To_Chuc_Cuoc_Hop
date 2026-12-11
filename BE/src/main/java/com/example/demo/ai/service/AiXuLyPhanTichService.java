package com.example.demo.ai.service;

import com.example.demo.ai.client.AiGeminiClient;
import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiHoSoPhanTich;
import com.example.demo.ai.prompt.AiPhanTichPrompt;
import com.example.demo.ai.repository.AiKetQuaPhanTichRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Semaphore;

@Service
public class AiXuLyPhanTichService {
    private final AiNguonPhienAmService source;
    private final AiNguCanhCuocHopService context;
    private final AiGeminiClient client;
    private final AiGeminiConfig config;
    private final AiKiemTraKetQuaService validator;
    private final AiKetQuaPhanTichRepository repository;
    private final ObjectMapper mapper = new ObjectMapper();
    private final Set<Integer> active = ConcurrentHashMap.newKeySet();
    private final Semaphore slots = new Semaphore(2);

    public record KetQua(int ketQuaAiId, AiHoSoPhanTich hoSo) {}

    public AiXuLyPhanTichService(AiNguonPhienAmService source,
            AiNguCanhCuocHopService context, AiGeminiClient client,
            AiGeminiConfig config, AiKiemTraKetQuaService validator,
            AiKetQuaPhanTichRepository repository) {
        this.source = source; this.context = context; this.client = client;
        this.config = config; this.validator = validator; this.repository = repository;
    }

    // No transaction is held across the external request.
    public KetQua phanTich(int hopId, int userId, int paId, int version) {
        var input = source.lay(hopId, userId, paId, version);
        var snapshot = context.lay(hopId, userId);
        if (!config.enabled() || config.apiKey() == null || config.apiKey().isBlank())
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "AI chua san sang");
        if (!active.add(hopId)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Dang phan tich");
        try {
            if (!slots.tryAcquire()) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "AI dang ban");
            try {
                var inputJson = mapper.writeValueAsString(Map.of("phienAm", input,
                    "nguCanh", snapshot, "promptVersion", AiPhanTichPrompt.VERSION));
                var result = client.generate(config.analysisModel(), List.of(
                    Map.of("text", AiPhanTichPrompt.TEXT), Map.of("text", input.noiDung())));
                var validated = validator.kiemTra(result.text());
                var output = new AiHoSoPhanTich(paId, version, AiPhanTichPrompt.VERSION,
                    result.model(), result.promptTokens(), result.outputTokens(), result.totalTokens(), validated);
                if (!input.equals(source.lay(hopId, userId, paId, version)))
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Phien am da thay doi");
                context.lay(hopId, userId); // recheck editable minutes and permissions
                int id = repository.luu(hopId, userId, inputJson, mapper.writeValueAsString(output));
                return new KetQua(id, output);
            } finally { slots.release(); }
        } finally { active.remove(hopId); }
    }
}
