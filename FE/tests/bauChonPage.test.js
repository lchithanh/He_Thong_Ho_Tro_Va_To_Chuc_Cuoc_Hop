import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let vite, BauChonCuaToi, CuocHopDangDienRa
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  ;({ default: BauChonCuaToi } = await vite.ssrLoadModule('/src/pages/thamdu/BauChonCuaToi.jsx'))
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
