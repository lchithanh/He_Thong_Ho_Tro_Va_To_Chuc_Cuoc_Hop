package com.example.demo.ai.service;
import com.example.demo.ai.repository.*;
import com.example.demo.ai.config.AiGeminiConfig;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Semaphore;

@Service
public class AiXuLyPhienAmService {
    private final AiQuyenCuocHopService permissions;
    private final AiGhiAmRepository recordings;
    private final AiPhienAmRepository transcripts;
    private final AiLuuTruGhiAmService storage;
    private final AiPhienAmService gemini;
    private final AiGeminiConfig config;
    private final Semaphore slots=new Semaphore(2);
    private final java.util.Set<Integer> active=ConcurrentHashMap.newKeySet();
    public AiXuLyPhienAmService(AiQuyenCuocHopService permissions,AiGhiAmRepository recordings,
        AiPhienAmRepository transcripts,AiLuuTruGhiAmService storage,AiPhienAmService gemini,AiGeminiConfig config) {
        this.permissions=permissions;this.recordings=recordings;this.transcripts=transcripts;
        this.storage=storage;this.gemini=gemini;this.config=config;
    }
    public List<AiPhienAmRepository.PhienAm> phienAm(int hop,int id,int user) {
        permissions.kiemTra(hop,user);
        if(!config.enabled() || config.apiKey().isBlank())
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"AI chưa được cấu hình");
        var file=recordings.tep(hop,id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Không tìm thấy ghi âm"));
        if(file.dongYGuiAiLuc()==null)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Chưa xác nhận được phép gửi ghi âm tới Gemini");
        if(!active.add(id)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Ghi âm đang được phiên âm");
        try {
            if(!slots.tryAcquire()) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,"AI đang bận");
            try {
                var result=gemini.phienAm(storage.doc(file.khoaLuuTru()),file.mimeType());
                permissions.kiemTra(hop,user);
                if(transcripts.luu(hop,id,user,result)!=1)
                    throw new ResponseStatusException(HttpStatus.CONFLICT,"Không thể lưu phiên âm");
                return transcripts.danhSach(hop);
            } finally { slots.release(); }
        } finally { active.remove(id); }
    }
}
