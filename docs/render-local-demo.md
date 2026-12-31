# Chạy eMeeting local và deploy

Nhánh cải thiện không đổi schema SQL, cấu hình MySQL local, JWT, WebSocket hay nghiệp vụ.
Profile `deploy` chỉ dùng cho Render. Không đưa mật khẩu, khóa JWT, khóa phiếu hoặc API key vào Git.

## Kiểm thử local (Windows PowerShell)

Chạy MySQL local và dùng Java 25. Kiểm tra các biến môi trường datasource
trong Eclipse/PowerShell không trỏ tới TiDB nếu muốn thao tác dữ liệu local.

```powershell
cd BE
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```

Mở terminal khác tại thư mục dự án:

```powershell
cd FE
npm ci
npm test
npm run test:bo-cuc
npm run build
npm run dev
```

Kiểm tra `http://localhost:8080/api/health` trả HTTP 200 và nội dung
`emeeting-ready`, rồi mở `http://localhost:5173`. Kiểm tra đăng nhập nội bộ,
khách mời, tạo hồ sơ, WebSocket, biểu quyết, xuất văn bản.
Endpoint health chỉ kiểm tra readiness Spring Boot, không kiểm tra truy vấn TiDB.

## Render và Cloudflare Pages

Sau khi local đạt, hợp nhất nhánh vào `deploy/render` để kích hoạt auto deploy.
Giữ nguyên datasource TiDB, TLS, CORS, các khóa bí mật, URL công khai và biến
`BACKEND_URL` ở Pages. Không cần import lại SQL.

Trong Render Environment:

- `SPRING_PROFILES_ACTIVE=deploy`
- `SPRING_DATASOURCE_HIKARI_MAXIMUMPOOLSIZE=3` (đổi giá trị 5 cũ nếu có).
- Nếu đã khai báo, đặt `SPRING_DATASOURCE_HIKARI_MINIMUMIDLE=1`,
  `SERVER_TOMCAT_THREADS_MAX=30` và `SERVER_TOMCAT_THREADS_MINSPARE=2`.
  Các giá trị này mặc định có trong application-deploy.properties.
- Giữ port 10000 hoặc PORT do Render cấp.

Sau khi backend mới Live, kiểm tra:

```powershell
curl.exe -i https://emeeting-backend-exge.onrender.com/api/health
curl.exe -i https://he-thong-ho-tro-va-to-chuc-cuoc-hop.pages.dev/api/health
```

Cả hai phải trả HTTP 200 và `emeeting-ready`. Sau đó có thể đặt Health Check
Path = `/api/health` ở Render Settings. Không đặt path trước khi phiên bản mới Live.

Trang đăng nhập tự thử kết nối khi mở, đến tối đa 5 phút, sau đó cho thử lại.
Không gửi mật khẩu khi đang chờ, không tự động gửi lại POST đăng nhập.
Không có tác vụ ping giữ máy chủ hoạt động liên tục. Sau khi sẵn sàng, dừng kiểm tra.
Nếu để trang mở lâu rồi máy chủ ngủ lại, tải lại trang để kiểm tra lần nữa.

Tìm `DEPLOY_MEMORY` trong Render Logs: heap / heap max, non-heap và tổng bộ nhớ cgroup
(nếu hệ điều hành cung cấp). Nếu dựa vào heap đơn thuần sẽ không thấy toàn bộ RAM.
Docker giữ giới hạn heap 256 MiB, thử Serial GC phù hợp máy nhỏ, thoát khi JVM
báo OutOfMemoryError. Không kết luận nguyên nhân lần restart trước khi có số liệu.
Theo dõi thời gian Started BeApplication và các sự kiện Instance failed;
nếu không ổn định, revert commit cải thiện và redeploy.

Render Free vẫn có cold start và hệ thống tệp tạm thời; dữ liệu SQL ở TiDB
không đồng nghĩa tệp upload được lưu bền vững. Chỉ demo bằng dữ liệu giả lập,
giữ bản local để dự phòng. Trước khi demo mở URL và đăng nhập thử vài phút.
