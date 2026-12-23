# Chuyển đổi HTTP frontend sang Axios

Nhánh thử nghiệm: refactor/chuyen-doi-axios, kế thừa commit 6c3bd0d của refactor/chuan-hoa-ui-ux. Không sửa BE, database, WebSocket/STOMP. Không merge trước khi kiểm tra thực tế.

## Luồng mã nguồn

- Trang React gọi hàm API nghiệp vụ, ví dụ `layDanhSachDeXuat` trong `FE/src/api/cuocHopApi.js`.
- Các hàm nghiệp vụ gọi `goiApi` trong `FE/src/api/apiClient.js`. File này là nơi duy nhất tạo Axios instance cho HTTP.
- Axios nhận method, URL, headers, data và AbortSignal. URL vẫn tương đối /api để Vite proxy sang BE.
- Đọc JWT từ đối số token có sẵn, không tự lấy từ localStorage hay gắn JWT cho khách. Giữ X-Ma-Loi-Moi ở các API khách, không đưa phiên vào URL.
- Dữ liệu dạng JSON được tuần tự hóa, FormData chuyển trực tiếp để adapter HTTP/trình duyệt tạo multipart boundary.
- Axios dùng XHR trên trình duyệt và HTTP trên Node. Response type arraybuffer bảo toàn từng byte của tệp. Chuyển về Response tại một điểm để các hàm đang sử dụng .ok, .status, .json(), .clone(), .blob() tiếp tục hoạt động. Response là đối tượng đọc dữ liệu, không thực hiện thêm request Fetch.
- `validateStatus: () => true` giữ nhánh xử lý lỗi HTTP 401/403/404/409/500 tại các API nghiệp vụ; lỗi kết nối và abort được phân biệt. Không tự logout, retry, đổi API hoặc thay đổi timeout. Không tự thêm token XSRF.
- no-store được thể hiện bằng Cache-Control: no-cache, no-store và Pragma: no-cache cho các API khách đang yêu cầu không lưu cache.
- AI đi qua cùng client nhưng không bật loading toàn trang hay đồng bộ hồ sơ sau POST, như trước đây. Giữ nguyên mã lỗi Gemini và các hàm gọi tác vụ.
- Xóa file `services/api.js` cũ không có nơi import (cấu hình Axios khác, đọc localStorage token); giữ một client duy nhất. Không thêm thư viện mới vào package.

Ví dụ gọi hàm (nhãn tham số tiếng Việt):

```js
const response = await goiApi('/api/cuoc-hop/7/bat-dau', {
  method: 'POST',
  token,
  duLieu: { lyDoNgoaiLe }
})
return docPhanHoiJson(response, 'Không bắt đầu được cuộc họp.')
```

Tên hàm và dữ liệu trả về trước đây không thay đổi. Chủ đích chỉ thay tầng vận chuyển; chưa viết lại toàn bộ API sang .data để tránh thay đổi hợp đồng trước buổi phản biện. JWT truyền rõ ràng theo phiên thay vì interceptor đọc storage tự động, vì cổng khách sử dụng phiên riêng.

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

Lần chuyển đổi: 123/123 test Node vượt qua, bao gồm test HTTP thật qua máy chủ local (JWT, guest no-cache, JSON, multipart PDF/DOCX/ghi âm, blob nhị phân, 204, 401/403/404/409/500, AbortSignal) và test loading/đồng bộ. Các test AI, khách và kết luận cũ thay mock Fetch bằng adapter Axios. Lint src và build thành công. Build có cảnh báo kích thước tệp lớn như trước. Kiểm tra Chromium với API giả lập: đăng nhập nội bộ, các màn hình chính theo vai trò, hộp thoại quản trị, menu điện thoại và trang khách; không ghi nhận lỗi JavaScript. Kiểm tra riêng XHR trên Chromium: multipart, phiên khách, byte nhị phân, 204 và 409 đều đạt.

Trước khi merge, thử bằng Backend và MySQL thử nghiệm trên máy của bạn:

- Đăng nhập nội bộ, đăng xuất, truy cập màn hình không đủ quyền.
- Lập/duyệt kế hoạch, mời, dời lịch, điểm danh, bắt đầu/kết thúc.
- Biểu quyết, bầu chọn, cùng thao tác ở hai tài khoản để xác nhận WebSocket vẫn cập nhật.
- Upload PDF/DOCX, xem trước và tải tệp chính thức; kiểm tra phiên bản, thu hồi và quyền khách.
- Đăng nhập khách, phản hồi lời mời/dời lịch; xác nhận JWT nội bộ không bị gắn vào request khách.
- Ghi âm, upload và phiên âm AI; kiểm tra lỗi Gemini, hủy request hoặc rời trang khi đang tải.
- Kiểm tra xung đột 409 khi sửa hồ sơ đã đổi trên máy khác, và trạng thái UI không bị reset bất thường.

Các test mock và HTTP cục bộ không thay thế kiểm thử Backend/DB thật.
