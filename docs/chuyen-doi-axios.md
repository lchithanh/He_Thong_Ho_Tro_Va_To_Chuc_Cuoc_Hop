# Chuyển đổi HTTP frontend sang Axios thuần

Nhánh thử nghiệm: `refactor/chuyen-doi-axios`, kế thừa `refactor/chuan-hoa-ui-ux`. Không sửa Backend, Database hay WebSocket/STOMP; không merge tự động.

## Cách viết API

React gọi các hàm nghiệp vụ trong `FE/src/api`. Các hàm dùng trực tiếp Axios instance được export mặc định bởi `apiClient.js`:

```js
import apiClient from './apiClient.js'

export async function layDanhSachDeXuat(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách đề xuất.',
    uuTienThongBao: true,
  })
  return data
}
```

Không còn cầu nối `goiApi`, `docPhanHoiJson`, Response kiểu Fetch, `.ok`, `.json()` hay `.blob()` trong mã HTTP nghiệp vụ. Dùng `get/post/put/delete` khi method cố định và `request` khi method được chọn động. Các hàm nhận cấu hình động dùng `data` thay cho `duLieu/body` trong cấu hình; tham số nghiệp vụ, URL và payload gửi Backend giữ nguyên.

## Cấu hình chung

- Request interceptor: gắn JWT theo tham số token; giữ header khách `X-Ma-Loi-Moi`, no-cache, AbortSignal và trạng thái loading.
- Response interceptor: Axios tự đọc JSON; trả `response.data`. Lỗi HTTP được chuyển thành Error có status và thông báo từ Backend hoặc thông báo mặc định của hàm nghiệp vụ. Không tự đăng xuất hoặc đổi phân quyền.
- Một số truy vấn cho phép 404/403 riêng theo nghiệp vụ. Phân biệt chưa có biên bản với không tồn tại cuộc họp.
- Upload truyền FormData trực tiếp. Download dùng `responseType: 'blob'`, trả Blob (Node dùng arraybuffer rồi chuyển Blob để kiểm thử).
- Sau thao tác thay đổi dữ liệu thành công có JWT, phát đồng bộ như trước. AI không tải lại giao diện chung và vẫn giữ mã lỗi Gemini.
- URL tương đối /api giữ Vite proxy hiện tại; không thêm dependency.

## Kiểm thử

Trong FE:

```powershell
npm ci
node --test
npm run test:giao-dien
npm run lint -- src
npm run build
npm run dev
```

Kết quả: 124/124 test Node, 9/9 test giao diện (nằm trong tổng 124), lint src không cảnh báo mã nguồn, Vite build thành công. Kiểm thử HTTP qua máy chủ local gồm JWT, guest, multipart PDF/DOCX/ghi âm, blob, phản hồi 204, lỗi HTTP, hủy request và loading/đồng bộ; thêm test cấu hình động của bầu chọn, nghị quyết và quản trị. Chromium với API giả lập kiểm tra các màn hình chính theo vai trò, menu mobile, cổng khách không báo lỗi JavaScript. Kiểm thử riêng XHR trên Chromium đạt với multipart, header khách, Blob, 204, 409.

Build còn cảnh báo kích thước chunk lớn. Chưa kiểm thử tích hợp Backend/MySQL thật hoặc chạy toàn bộ luồng nghiệp vụ trên dữ liệu thực; cần thực hiện trước khi merge.
