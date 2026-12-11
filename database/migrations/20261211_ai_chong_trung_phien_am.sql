-- Dam bao moi ban ghi am chi co mot ban phien am.
ALTER TABLE ai_phien_am_cuoc_hop
ADD CONSTRAINT uk_ai_pa_ghi_am UNIQUE (ghi_am_id);
