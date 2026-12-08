# Design System React + Tailwind CSS
Bộ giao diện dùng chung cho các màn hình thư ký, lãnh đạo/chủ trì, cán bộ, quản trị và khách. Không chứa logic gọi API, không thay đổi quyền xử lý.

## Tokens
`src/style/designSystem.css` định nghĩa CSS variables và Tailwind v4 aliases:
- `brand` (#0D9488), `brand-action` (#0F766E, tương phản với chữ trắng), `brand-hover`, `brand-soft`.
- `app-bg`, `app-surface`, `app-border`, `app-ink`, `app-muted`, `rounded-card`.
- Các màu trạng thái (info, success, warning, danger, neutral) độc lập với nút chính. Badge số thông báo màu đỏ, ẩn số 0, tối đa hiển thị 99+.
- Chế độ phòng họp tối dùng `.khong-gian-toi` và các variant `phong-toi:` hiện có.

## Components
| Component | Công dụng |
|---|---|
| Button | primary / secondary / danger; busy, disabled, type |
| Panel | default / inset; as |
| Field | input, select, textarea (as), native props |
| StatusBadge | neutral / info / success / warning / danger |
| NotificationBadge | count, className; bổ sung số đọc được vào nhãn của nút cha |
| Feedback | success / danger / warning / info với role status hoặc alert |
| Tabs | items {id,label,count}; value/onChange; tablist có điều hướng bàn phím |
| DataTable | khung cuộn ngang, bảng native; label, tableClassName |
| GiaoDienPhongHop | Header, bộ lọc, hộp thoại native, trường ngày/tìm kiếm dùng token chung |
| PhanTrangCuocHop | phân trang danh sách và bảng |

Tạo thành phần mới từ `src/components/ui/`:
```jsx
import Button from '../components/ui/Button.jsx'
import Panel from '../components/ui/Panel.jsx'
import Feedback from '../components/ui/Feedback.jsx'

<Panel className="space-y-3">
  <Feedback variant="success">{message}</Feedback>
  <Button busy={saving} onClick={save}>Lưu</Button>
</Panel>
```
Các component cũ dùng `giaoDienPhongHop.js` và `lopBieuMau.js` được nối tới class chung để chuyển đổi dần, không đổi signature. Không ghi đè màu cảnh báo/trạng thái bằng màu thương hiệu. Bảng và tài liệu A4 vẫn giữ nội dung, cấu trúc nghiệp vụ và định dạng in.

## Điều hướng nghiệp vụ
`src/utils/workflowNext.js`: quyết định đích dựa trên trạng thái và quyền từ response đã tải lại sau thao tác thành công. Không tự duyệt, gửi thư, điểm danh, phát hành hoặc vượt quyền. Nếu bước tiếp theo do người khác xử lý, hiển thị lịch sử/chờ xử lý; UI giữ nút quay lại và các nhóm hồ sơ.
- Tiếp nhận → lịch/kế hoạch; lập lịch → nội dung kế hoạch; lưu → tài liệu.
- Trình/chuyển cấp/duyệt → tab được phép hoặc lịch sử. Duyệt xong và có lịch xác nhận + quyền tổ chức → lời mời.
- Kết thúc cuộc họp → thư ký/chủ trì mở biên bản, thành viên mở hồ sơ sau họp.
- Trình/phát hành biên bản từ chi tiết → kết luận; duyệt kết luận từ hàng chờ → hàng chờ phát hành; phát hành → hồ sơ sau họp.
- Phản hồi lời mời/dời lịch → danh sách theo trạng thái; giữ các ràng buộc, xác nhận và bộ lọc.

## Kiểm thử
```sh
cd FE
node --test tests/*.test.js
npm run lint
npm run build
```
Kiểm tra thủ công với BE và dữ liệu test: phân quyền, trường hợp chưa đạt điều kiện, lỗi API, cấp duyệt khác, đổi lịch, cuộc họp kết thúc, phát hành; kiểm tra trên cửa sổ nhỏ và giao diện phòng họp tối. Không tự động thực hiện thao tác thay người dùng.
