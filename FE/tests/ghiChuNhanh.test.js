import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LOAI_CHOT, LOAI_Y_KIEN, taoNhapGhiChu, coNoiDungGhiChu, loaiGhiChuBanDau, taoDuLieuGhiChu, nguoiPhatBieuGanDay } from '../src/pages/thuky/ghiChuNhanh.js'

test('Quick next note keeps speaker but clears previous content and topic', () => {
  const nhap = taoNhapGhiChu(null, 'Thành viên A')
  assert.deepEqual(nhap, { nguoiPhatBieu: 'Thành viên A', chuDe: '', yKienChinh: '', noiDungChot: '' })
  assert.equal(coNoiDungGhiChu(nhap), false)
  assert.equal(loaiGhiChuBanDau(nhap), LOAI_Y_KIEN)
})
test('Editing keeps both types of content and server version', () => {
  const cu = { ghiChuId: 2, phienBan: 5, chuDe: 'Tiến độ', nguoiPhatBieu: 'A', yKienChinh: 'Ý kiến', noiDungChot: 'Quyết định' }
  const nhap = taoNhapGhiChu(cu)
  nhap[LOAI_CHOT] = 'Quyết định mới'
  assert.deepEqual(taoDuLieuGhiChu(nhap, cu), { chuDe:'Tiến độ', nguoiPhatBieu:'A', yKienChinh:'Ý kiến', noiDungChot:'Quyết định mới', phienBan:5 })
  assert.equal(loaiGhiChuBanDau(taoNhapGhiChu({ noiDungChot: 'Chốt' })), LOAI_CHOT)
})
test('Either note type can be saved; whitespace alone cannot', () => {
  assert.ok(coNoiDungGhiChu(taoNhapGhiChu({ noiDungChot: 'Có quyết định' })))
  assert.ok(coNoiDungGhiChu(taoNhapGhiChu({ yKienChinh: 'Có ý kiến' })))
  assert.equal(coNoiDungGhiChu(taoNhapGhiChu({ yKienChinh: '  ', noiDungChot: '\n' })), false)
})
test('Recent speakers are distinct, newest-first and still eligible', () => {
  const notes = ['A','B','C','D','B','X'].map(nguoiPhatBieu => ({ nguoiPhatBieu }))
  assert.deepEqual(nguoiPhatBieuGanDay(notes, ['A','B','C','D'].map(hoTen => ({ hoTen }))), ['B','D','C'])
})

test('Initial quick form renders one content box without the optional topic editor or formatting toolbar', async () => {
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { createServer } = await import('vite')
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom' })
  try {
    const { default: GhiChuCuocHop } = await vite.ssrLoadModule('/src/pages/thuky/GhiChuCuocHop.jsx')
    const html = renderToStaticMarkup(createElement(GhiChuCuocHop, { cuocHopId: 1, token: '', kichHoat: true, thanhVien: [] }))
    assert.equal((html.match(/<textarea\b/g) ?? []).length, 1)
    assert.match(html, /Ghi chú cuộc họp/)
    assert.match(html, /✓ Chủ trì chốt/)
    assert.doesNotMatch(html, /Chủ đề \(tùy chọn\)/)
    assert.doesNotMatch(html, /Xem định dạng/)
  } finally {
    await vite.close()
  }
})
