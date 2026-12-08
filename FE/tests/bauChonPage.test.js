import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let vite, BauChonCuaToi, CuocHopDangDienRa, KetQuaBauChonCuaToi
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  ;({ default: BauChonCuaToi } = await vite.ssrLoadModule('/src/pages/thamdu/BauChonCuaToi.jsx'))
  ;({ default: KetQuaBauChonCuaToi } = await vite.ssrLoadModule('/src/pages/thamdu/KetQuaBauChonCuaToi.jsx'))
  ;({ default: CuocHopDangDienRa } = await vite.ssrLoadModule('/src/pages/thamdu/CuocHopDangDienRa.jsx'))
})
after(async () => { await vite?.close() })

const props = { token: 'test', onMoPhongHop: () => {} }
const renderPage = (duLieuBauChon) => renderToStaticMarkup(createElement(BauChonCuaToi, { ...props, duLieuBauChon }))

test('Bầu chọn hiển thị trạng thái đang tải thay vì trang trắng', () => {
  const html = renderPage(undefined)
  assert.match(html, /Đang tải danh sách lượt bầu/)
  assert.match(html, /Đang kiểm tra cuộc họp/)
  assert.match(html, /Kiểm tra lại/)
  assert.doesNotMatch(html, /Chưa có lượt bầu cần bạn bỏ phiếu/)
})

test('Bầu chọn vẫn hiển thị nội dung khi không có lượt bầu', () => {
  const html = renderPage({ hoSo: [] })
  assert.match(html, /Lượt bầu cần bạn bỏ phiếu \(0\)/)
  assert.match(html, /Chưa có lượt bầu cần bạn bỏ phiếu/)
  assert.match(html, /Cuộc họp đang diễn ra/)
})

test('Bầu chọn hiển thị lỗi tải và không báo nhầm là không có lượt bầu', () => {
  const html = renderPage({ loi: true })
  assert.match(html, /role="alert"/)
  assert.match(html, /Chưa tải được danh sách lượt bầu/)
  assert.doesNotMatch(html, /Chưa có lượt bầu cần bạn bỏ phiếu/)
})

test('Bầu chọn hiển thị lượt hợp lệ và nút mở lượt bầu', () => {
  const html = renderPage({ hoSo: [
    { vongId: 1, cuocHopId: 161, tieuDe: 'Bầu ban điều hành' },
    { vongId: 2, cuocHopId: null, tieuDe: 'Lượt không có phòng họp' },
  ] })
  assert.match(html, /Lượt bầu cần bạn bỏ phiếu \(1\)/)
  assert.match(html, /Bầu ban điều hành/)
  assert.match(html, /Mở lượt bầu/)
  assert.doesNotMatch(html, /Lượt không có phòng họp/)
})

test('Danh sách họp chỉ hiện trạng thái ban đầu ở trang yêu cầu', () => {
  assert.equal(renderToStaticMarkup(createElement(CuocHopDangDienRa, props)), '')
  assert.match(renderToStaticMarkup(createElement(CuocHopDangDienRa, { ...props, hienTrangTrong: true })), /Cuộc họp đang diễn ra/)
})


const renderKetQua = duLieu => renderToStaticMarkup(createElement(KetQuaBauChonCuaToi, { duLieu }))
const vong = { cuocHopId: 161, cuocBauId: 5, tieuDe: 'Bầu đại diện', tieuDeCuocHop: 'Họp chuyên môn',
  thoiGianHop: '2026-12-08T09:00:00', vongBauId: 9, soVong: 1, phanDinh: false, trangThai: 'DA_CHOT',
  soCuTri: 5, soDaBoPhieu: 4, soNguoiDuocChon: 1,
  ungVien: [{ ungVienId: 2, hoTen: 'Nguyễn Văn A', soLuotChon: 3, ketQua: 'DUOC_CHON' }] }

test('Kết quả bầu chọn có trạng thái tải, trống và lỗi riêng', () => {
  assert.match(renderKetQua(null), /Đang tải kết quả bầu chọn/)
  assert.match(renderKetQua({ danhSach: [] }), /Chưa có kết quả bầu chọn liên quan đến bạn/)
  assert.match(renderKetQua({ loi: 'Không kết nối' }), /Chưa tải được kết quả bầu chọn/)
})

test('Kết quả nhóm theo cuộc bầu, hiển thị số phiếu và tên ứng viên theo từng vòng', () => {
  const html = renderKetQua({ danhSach: [vong, { ...vong, vongBauId: 10, phanDinh: true }] })
  assert.match(html, /Kết quả bầu chọn \(1 cuộc bầu\)/)
  assert.match(html, /Họp chuyên môn/)
  assert.match(html, /4\/5 cử tri đã bỏ phiếu/)
  assert.match(html, /Nguyễn Văn A/)
  assert.match(html, /3 lượt chọn/)
  assert.match(html, /Được chọn ở vòng này/)
  assert.match(html, /Bầu phụ vòng/)
})

test('Không hiện kết quả vòng đang mở; phân biệt đồng phiếu và vòng hủy', () => {
  const html = renderKetQua({ danhSach: [
    { ...vong, trangThai: 'CHO_PHAN_DINH', ungVien: [{ ungVienId: 2, hoTen: 'Nguyễn Văn A', soLuotChon: 2, ketQua: 'DONG_PHIEU' }] },
    { ...vong, vongBauId: 10, trangThai: 'DANG_MO', ungVien: [{ ungVienId: 3, hoTen: 'Người chưa công bố' }] },
    { ...vong, vongBauId: 11, trangThai: 'DA_HUY', ungVien: [], soDaBoPhieu: 0 },
  ] })
  assert.match(html, /Kết quả tạm thời, còn chờ bầu phụ/)
  assert.match(html, /Đồng phiếu/)
  assert.match(html, /Không có phiếu được gửi/)
  assert.doesNotMatch(html, /Người chưa công bố/)
})
