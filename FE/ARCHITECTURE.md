# Frontend architecture

Base: b317a23 (codex/thu-gon-va-nang-cap-cuoc-hop).

- Pages/components use named domain services, not fetch directly.
- services/core/apiClient.js is the existing fetch transport, retaining explicit JWT, response, abort, multipart and mutation synchronization behavior.
- services/{auth,cuoc-hop,lich-hop,tham-du,bieu-quyet,van-ban,quan-tri,thong-bao}: domain APIs. Existing src/api modules are compatibility exports.
- hooks: React synchronization, STOMP connection and notification count. Existing services/use* imports remain compatible.
- components/ui: reusable React/Tailwind primitives, beginning with NotificationBadge. Existing layout and stylesheet geometry remain.
- services/api.js is an unused legacy Axios client; do not use for new code. Kept for compatibility.
- Existing generic operations (admin, elections, resolutions) retain their dynamic suffix contracts. File preview URLs remain component inputs; file HTTP transport is in tepHoSoService.
- No backend/database changes. No dependency changes.

## Verification
Run from FE:
```sh
npm ci
npm run build
npm run lint
node --test tests/*.test.js
python scripts/audit-api.py
```
API-AUDIT.txt is the static mapping inventory. Candidate matching uses path segments, not proof of HTTP method, authorization, request/response schema or runtime behavior; dynamic suffixes require checking caller actions against controllers. Existing API function bodies are retained wherever possible. Live backend/database and all actor workflows have not been tested here.
