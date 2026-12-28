// Kiểm tra render React với dữ liệu giả lập, không kết nối dịch vụ hoặc DB.
import { createServer } from 'vite'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import assert from 'node:assert/strict'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
try {
  const { default: Lich } = await vite.ssrLoadModule('/src/lich-hop/LichCuocHop.jsx')
  const { default: BoCuc } = await vite.ssrLoadModule('/src/layouts/BoCucChung.jsx')
  const { default: TieuDe } = await vite.ssrLoadModule('/src/pages/TieuDeTongQuanCuocHop.jsx')
  const hop = {
    lichHopId: 17,
    tieuDeCuocHop: 'Họp giao ban',
    thoiGianBatDau: '2026-12-09T08:00:00',
    thoiGianKetThuc: '2026-12-09T09:00:00',
    trangThai: 'DA_XAC_NHAN',
    tenPhongHop: 'Phòng A2',
  }
  const props = {
    danhSach: [hop],
    ngayChon: new Date(2026, 11, 9),
    onChonNgay: () => {},
    onMoDeXuat: () => {},
    renderChiTiet: () => null,
  }
  const html = renderToStaticMarkup(React.createElement(Lich, props))
  assert.match(html, /Họp giao ban/)
  assert.match(html, /Đề xuất lịch họp/)
  assert.match(html, /Lịch trong ngày/)
  assert.match(html, /aria-expanded="false"/)
  assert.doesNotMatch(html, /em-calendar-day-open/)
  assert.match(html, /em-event-confirmed/)
  assert.match(html, /Đã hủy \/ thay thế/)
  const noPermission = renderToStaticMarkup(
    React.createElement(Lich, { ...props, onMoDeXuat: undefined, loiTai: 'Lỗi thử nghiệm' }),
  )
  assert.doesNotMatch(noPermission, /Đề xuất lịch họp/)
  assert.match(noPermission, /Lỗi thử nghiệm/)

  const nguoiDung = {
    hoTen: 'Nguyễn Thị Minh',
    maVaiTro: 'THU_KY',
    tenVaiTro: 'Thư ký',
    tenPhongBan: 'Văn phòng',
    token: 'mock',
  }
  const header = renderToStaticMarkup(
    React.createElement(
      BoCuc,
      { nguoiDung, dieuHuong: [{ id: 'lich-hop', ten: 'Lịch họp' }], mucDangChon: 'lich-hop' },
      'Nội dung',
    ),
  )
  assert.match(header, /Hệ thống quản lý cuộc họp/)
  assert.match(header, /Nguyễn Thị Minh/)
  assert.match(header, /Văn phòng/)
  assert.match(header, /aria-current="page"/)
  const title = renderToStaticMarkup(React.createElement(TieuDe, { nguoiDung, coLichHop: true }))
  assert.match(title, /Xin chào, Nguyễn Thị Minh/)
  assert.match(title, /Mở lịch họp/)
  const { default: XemThu } = await vite.ssrLoadModule('/xem-thu/XemThu.jsx')
  const mau = renderToStaticMarkup(React.createElement(XemThu))
  assert.match(mau, /Hồ sơ gần đây/)
  assert.match(mau, /Chờ lãnh đạo duyệt/)
  assert.match(mau, /Mở kết luận/)
  assert.doesNotMatch(mau, /data-jsx=/)
  const { default: DanhSach } = await vite.ssrLoadModule('/src/pages/ho-so/DanhSachHoSo.jsx')
  const trong = renderToStaticMarkup(
    React.createElement(DanhSach, {
      danhSach: [],
      boLoc: { tuKhoa: '', trangThai: '', khoangNgay: {} },
    }),
  )
  assert.match(trong, /Chưa có đề xuất cuộc họp/)
  assert.doesNotMatch(trong, /Xóa bộ lọc/)
  console.log(
    '6 kiểm tra render thành công gồm lịch, quyền, điều hướng, lời chào, tổng quan và hồ sơ trống.',
  )
} finally {
  await vite.close()
}
