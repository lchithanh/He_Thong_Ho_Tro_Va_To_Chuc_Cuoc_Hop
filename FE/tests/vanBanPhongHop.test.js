import assert from 'node:assert/strict'
import { before, after, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
let vite, XemVanBan
before(async () => {
  vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom' })
  ;({ default: XemVanBan } = await vite.ssrLoadModule('/src/pages/thamdu/XemVanBanCuocHop.jsx'))
})
after(async () => { await vite?.close() })
const render = (vanBan, ten = 'Biên bản cuộc họp') => renderToStaticMarkup(createElement(XemVanBan, {vanBan, ten}))
test('Both document types share A4 and effective version', () => {
  for (const ten of ['Biên bản cuộc họp','Kết luận cuộc họp']) {
    const html = render({ tieuDe: 'Bản cũ', noiDungChinhThuc: 'Nội dung cũ', hieuLuc: { tieuDe: 'Tiêu đề mới', noiDung: 'Nội dung hiện hành', trangThai: 'HIEN_HANH', phienBan: 2, lichSu: [] } }, ten)
    assert.match(html, /Xem trước A4/)
    assert.match(html, /Hiện hành · Bản 2/)
    assert.match(html, /Nội dung hiện hành/)
    assert.doesNotMatch(html, /Nội dung cũ/)
    assert.doesNotMatch(html, /Điều chỉnh sau phát hành/)
  }
})
test('Withdrawn document does not render original as effective content', () => {
  const html = render({tieuDe:'Bản cũ', noiDung:'Nội dung đã bị thu hồi', hieuLuc:{trangThai:'DA_THU_HOI', phienBan:2, noiDung:null, lichSu:[]}})
  assert.match(html, /Văn bản đã thu hồi/)
  assert.doesNotMatch(html, /Nội dung đã bị thu hồi/)
})

test('Minutes preview has secretary and chair signature places, conclusion only chair', () => {
  const minutes = render({tieuDe:'Họp', noiDung:'Nội dung',tenNguoiSoan:'Thư ký A'})
  assert.match(minutes, /Thư ký cuộc họp/)
  assert.match(minutes, /Thư ký A/)
  assert.match(minutes, /Chủ trì cuộc họp/)
  assert.doesNotMatch(render({tieuDe:'Họp', noiDung:'Nội dung'}, 'Kết luận cuộc họp'), /Thư ký cuộc họp/)
})
