import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

// Khung nội dung chỉ là gợi ý soạn thảo. Không tự xác nhận kết quả hoặc tạo nghĩa vụ.
export const MUC_BIEN_BAN = [
  { tieuDe: 'I. Thời gian, địa điểm', goiY: 'Ghi thời gian bắt đầu, kết thúc thực tế, địa điểm và hình thức họp.' },
  { tieuDe: 'II. Thành phần tham dự', goiY: 'Chủ trì, thư ký, khách mời, số người có mặt/vắng mặt theo điểm danh.' },
  { tieuDe: 'III. Nội dung và diễn biến thảo luận', goiY: 'Theo từng chủ đề: người phát biểu, ý kiến chính, giải trình và ý kiến khác.' },
  { tieuDe: 'IV. Kết quả biểu quyết và bầu chọn', goiY: 'Chèn kết quả đã chốt từ hệ thống; giữ nguyên số liệu và mã đối chiếu.' },
  { tieuDe: 'V. Nội dung chủ trì chốt', goiY: 'Tóm tắt nội dung thực sự được thống nhất; phân biệt ý kiến chưa thống nhất.' },
  { tieuDe: 'VI. Kết thúc cuộc họp', goiY: 'Thời điểm kết thúc, việc thông qua biên bản (nếu có), tài liệu kèm theo.' },
]
export const MUC_KET_LUAN = [
  { tieuDe: 'I. Cơ sở và nội dung cuộc họp', goiY: 'Tóm tắt mục đích và căn cứ từ biên bản được duyệt, không sao chép căn cứ pháp lý của mẫu.' },
  { tieuDe: 'II. Nội dung thống nhất và quyết định', goiY: 'Ghi theo từng vấn đề; chỉ nêu quyết định đã được chủ trì xác nhận.' },
  { tieuDe: 'III. Kết quả biểu quyết, bầu chọn', goiY: 'Nếu có, chèn nguyên kết quả từ nguồn đã chốt.' },
  { tieuDe: 'IV. Tổ chức thực hiện', goiY: 'Đơn vị/cá nhân, công việc, thời hạn nếu thực tế đã được giao; không tự suy diễn.' },
  { tieuDe: 'V. Nội dung cần tiếp tục xử lý', goiY: 'Vấn đề còn mở, nội dung cần xác minh hoặc báo cáo lại (nếu có).' },
]
const heading = (muc) => '## ' + muc.tieuDe
const lines = (noiDung) => (noiDung ?? '').split(/\r?\n/)
export function themKhung(noiDung, cacMuc, thuTu = cacMuc) {
  let text = noiDung ?? ''
  for (const muc of cacMuc) {
    const ds = lines(text)
    if (ds.includes(heading(muc))) continue
    const i = thuTu.indexOf(muc)
    const keTiep = thuTu.slice(i + 1).map(heading).find(tieuDe => ds.includes(tieuDe))
    if (keTiep) {
      const moc = ds.indexOf(keTiep)
      text = [ds.slice(0, moc).join('\n').trimEnd(), heading(muc), ds.slice(moc).join('\n')].filter(Boolean).join('\n\n')
    } else text = [text.trimEnd(), heading(muc)].filter(Boolean).join('\n\n')
  }
  return text
}
export function goiYThongTinHop(hop) {
  if (!hop) return []
  const thongTin = [
    ['Bắt đầu thực tế', hop.thoiGianBatDauThucTe && dinhDangNgayGio(hop.thoiGianBatDauThucTe)],
    ['Kết thúc thực tế', hop.thoiGianKetThucThucTe && dinhDangNgayGio(hop.thoiGianKetThucThucTe)],
    ['Địa điểm theo lịch đã duyệt', hop.thongTinThuMoi?.diaDiem],
    ['Chủ trì', hop.tenNguoiChuTri],
    ['Thư ký', hop.tenThuKyCuocHop],
  ].filter(([, giaTri]) => giaTri)
  return thongTin.map(([nhan, giaTri]) => nhan + ': ' + giaTri)
}
export function chenVaoMuc(noiDung, muc, noiDungNguon) {
  if (!noiDungNguon?.trim() || noiDung?.includes(noiDungNguon)) return noiDung ?? ''
  const ds = lines(noiDung)
  const viTri = ds.indexOf(heading(muc))
  if (viTri < 0) return [noiDung?.trimEnd(), heading(muc), noiDungNguon].filter(Boolean).join('\n\n')
  const keTiep = ds.findIndex((dong, i) => i > viTri && dong.startsWith('## '))
  const moc = keTiep === -1 ? ds.length : keTiep
  return [ds.slice(0, moc).join('\n').trimEnd(), noiDungNguon, ds.slice(moc).join('\n')].filter(Boolean).join('\n\n')
}
export function tachNguonGhiChu(noiDung) {
  const moc = '\n\nĐIỂM DANH THÀNH VIÊN NỘI BỘ'
  const i = (noiDung ?? '').lastIndexOf(moc)
  return i < 0 ? { thaoLuan: noiDung, diemDanh: '' } : { thaoLuan: noiDung.slice(0, i), diemDanh: noiDung.slice(i + 2) }
}
export function capNhatOThemNoiDung(o, value) {
  if (!o || o.matches(':disabled') || (o.maxLength >= 0 && value.length > o.maxLength)) return false
  o.value = value
  o.dispatchEvent(new Event('input', { bubbles: true }))
  return true
}
