-- Run once after existing schema, before deploying this backend.
-- Existing ballots retain EXACT_N behavior. No historical data removed.
ALTER TABLE vong_bau ADD COLUMN kieu_lua_chon VARCHAR(16) NOT NULL DEFAULT 'EXACT_N';
ALTER TABLE cau_hinh_vong_bau ADD COLUMN kieu_lua_chon VARCHAR(16) NOT NULL DEFAULT 'EXACT_N';
