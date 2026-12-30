package com.example.demo.ai.service;

import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.example.demo.ai.client.AiGeminiClient;
import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;

/** Gọi Gemini để chuyển dữ liệu âm thanh thành văn bản phiên âm. */
@Service
public class AiPhienAmService {
    private final AiGeminiClient client;
    private final AiGeminiConfig config;
    // Giới hạn nội bộ cho yêu cầu inline, không phải hạn mức của Google.
    public static final int MAX_AUDIO_BYTES = 10 * 1024 * 1024;
    private static final Set<String> TYPES = Set
            .of(
                    "audio/mp4",
                    "audio/mpeg",
                    "audio/wav",
                    "audio/webm",
                    "audio/ogg",
                    "audio/flac");

    public AiPhienAmService(AiGeminiClient client, AiGeminiConfig config) {
        this.client = client;
        this.config = config;
    }

    /** Gửi dữ liệu âm thanh và loại MIME đến client AI để phiên âm. */
    public AiGeminiResult phienAm(byte[] audio, String mimeType) {
        if (audio == null
                || audio.length == 0
                || audio.length > MAX_AUDIO_BYTES
                || mimeType == null
                || !TYPES.contains(mimeType)) {
            throw new IllegalArgumentException("File âm thanh không hợp lệ hoặc vượt 10 MiB.");
        }
        String duLieuMaHoa = Base64.getEncoder().encodeToString(audio);
        Map<String, String> amThanh = Map.of("mimeType", mimeType, "data", duLieuMaHoa);
        // Dùng khi cấu hình model đa phương thức nhận cả audio và prompt.
        // Với model phiên âm chuyên dụng, client giữ yêu cầu audio-only.
        String huongDan = """
                Phiên âm bản ghi cuộc họp bằng tiếng Việt.
                Bản ghi có thể có nhiều người phát biểu.
                Giữ nguyên lời nói và thứ tự phát biểu khi nghe được.
                Nếu phân biệt được lượt nói, ghi Người nói 1, Người nói 2...
                Không suy đoán tên hoặc danh tính người phát biểu.
                Đánh dấu [Không nghe rõ] cho đoạn không thể nhận diện.
                Không tóm tắt, dịch hoặc tự tạo nội dung.
                """;
        List<Map<String, Object>> noiDung = List.of(
                Map.of("text", huongDan),
                Map.of("inlineData", amThanh));
        return client.generate(config.transcriptionModel(), noiDung);
    }
}
