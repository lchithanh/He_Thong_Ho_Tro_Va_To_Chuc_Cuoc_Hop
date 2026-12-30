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
  const { default: Phong } = await vite.ssrLoadModule('/src/pages/phong-hop/NoiDungPhongHop.jsx')
  const { default: Kho } = await vite.ssrLoadModule('/src/pages/sau-hop/KhoTaiLieuSauHop.jsx')
  const muc = { id: 'tai-lieu', ten: 'Tài liệu cuộc họp' }
  function taiLieuPhong(trangThai) {
    return renderToStaticMarkup(React.createElement(Phong, {
      hop: { trangThai }, cuocHopId: 17, cacMuc: [muc], mucHienTai: muc,
      IconMuc: () => null, laNguoiDieuHanh: true, onMoHoSo: () => {},
    }))
  }

  const daKetThuc = taiLieuPhong('DA_KET_THUC')
  const khoSauHop = renderToStaticMarkup(React.createElement(Kho, { hop: 17 }))
  assert.ok(daKetThuc.includes(khoSauHop))
  assert.match(daKetThuc, /Chỉ đọc/)
  assert.doesNotMatch(daKetThuc, /Quản lý hồ sơ|Tải lên và chia sẻ|Đóng hồ sơ|Phân phối/)
  const dangHop = taiLieuPhong('DANG_DIEN_RA')
  assert.match(dangHop, /Tài liệu trong cuộc họp/)
  assert.doesNotMatch(dangHop, /Chỉ đọc/)
  const { BangQuyen } = await vite.ssrLoadModule('/src/pages/sau-hop/BangPhanPhoi.jsx')
  const mauQuyen = {
    banBienBan: 1, banKetLuan: 2,
    danhSach: [
      { ma: 'tv-1', ten: 'An', coEmail: true, daCap: ['bien-ban', 'ket-luan'] },
      { ma: 'kh-2', ten: 'Bình', khach: true, tep: ['bien-ban'], daCap: [] },
    ],
    theoDoi: {
      'bien-ban': { daCap: { 'tv-1': { email: 'DA_GUI' } } },
      'ket-luan': { daCap: { 'tv-1': { email: 'LOI' } } },
    },
  }
  const bang = renderToStaticMarkup(React.createElement(BangQuyen, { mau: mauQuyen }))
  assert.match(bang, /Biên bản v1/)
  assert.match(bang, /Kết luận v2/)
  assert.match(bang, /Biên bản · Đã gửi email/)
  assert.match(bang, /Kết luận · Gửi email lỗi/)
  assert.match(bang, /Thiếu PDF/)
  assert.match(bang, /Chưa cấp/)

  const { default: ChiTiet } = await vite.ssrLoadModule('/src/pages/sau-hop/ChiTietSauHop.jsx')
  for (const dieuHanh of [true, false]) {
    const hoSo = { id: 17, tieuDe: 'Giao ban', vanBan: [], viec: [], dieuHanh }
    const trang = renderToStaticMarkup(React.createElement(ChiTiet, { hop: hoSo }))
    assert.equal(trang.includes('>Phân phối</button>'), dieuHanh)
  }
  const { default: ZipKhach } = await vite.ssrLoadModule('/src/pages/khach/ZipVanBanKhach.jsx')
  for (const duocTaiZip of [true, false]) {
    const vb = { loai: 'bien-ban', ban: 1, trangThai: 'DA_PHAT_HANH', duocTaiZip }
    const hoSo = { id: 17, tieuDe: 'Giao ban', coBienBan: true, vanBan: [vb], viec: [] }
    const noiBo = renderToStaticMarkup(React.createElement(ChiTiet, { hop: hoSo }))
    const pdf = duocTaiZip ? { 'bien-ban': 1 } : {}
    const khach = renderToStaticMarkup(React.createElement(ZipKhach, { ma: 'ma', pdf }))
    assert.equal(noiBo.includes('Tải hồ sơ (ZIP)'), duocTaiZip)
    assert.equal(khach.includes('Tải hồ sơ (ZIP)'), duocTaiZip)
    assert.doesNotMatch(noiBo, /Excel điểm danh|Tải hồ sơ quản lý/)
  }
  const { default: PhanTrang } = await vite.ssrLoadModule('/src/components/PhanTrangCuocHop.jsx')
  const trangMayChu = renderToStaticMarkup(React.createElement(PhanTrang, {
    danhSach: ['Hồ sơ 21', 'Hồ sơ 22'], tongSo: 22, trangMayChu: 2, coTrang: 10,
  }, (ds) => React.createElement('div', null, ds.join(', '))))
  assert.match(trangMayChu, /Hồ sơ 21, Hồ sơ 22/)
  assert.match(trangMayChu, /21–22 \/ 22/)
  assert.match(trangMayChu, /3\/3/)
  console.log(
    '13 kiểm tra render thành công, gồm phân trang máy chủ và quyền tải ZIP.',
  )
} finally {
  await vite.close()
}
