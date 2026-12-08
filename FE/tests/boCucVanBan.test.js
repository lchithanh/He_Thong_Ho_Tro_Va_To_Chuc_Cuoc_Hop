import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MUC_BIEN_BAN, MUC_KET_LUAN, themKhung, chenVaoMuc, tachNguonGhiChu } from '../src/pages/thuky/boCucVanBan.js'
test('Templates only add missing headings and preserve existing text', () => {
  for (const muc of [MUC_BIEN_BAN, MUC_KET_LUAN]) {
    const text = themKhung('Bản nháp hiện có', muc)
    assert.ok(text.startsWith('Bản nháp hiện có'))
    assert.equal(themKhung(text, muc), text)
    assert.equal(text.split('\n').filter(line => line.startsWith('## ')).length, muc.length)
    assert.ok(!text.includes(muc[0].goiY))
  }
})
test('Insert exact result source under its section, preserving next heading', () => {
  const source = '[BQ-1]\nKết quả: 3/5\n[/BQ-1]'
  const text = chenVaoMuc(themKhung('', MUC_BIEN_BAN), MUC_BIEN_BAN[3], source)
  assert.ok(text.includes('## ' + MUC_BIEN_BAN[3].tieuDe + '\n\n' + source + '\n\n## ' + MUC_BIEN_BAN[4].tieuDe))
  assert.equal(chenVaoMuc(text, MUC_BIEN_BAN[3], source), text)
})
test('Separate raw discussion and original attendance block without inventing text', () => {
  assert.deepEqual(tachNguonGhiChu('GHI CHÚ CUỘC HỌP\nÝ kiến A\n\nĐIỂM DANH THÀNH VIÊN NỘI BỘ\n- A — Có mặt'),
    { thaoLuan: 'GHI CHÚ CUỘC HỌP\nÝ kiến A', diemDanh: 'ĐIỂM DANH THÀNH VIÊN NỘI BỘ\n- A — Có mặt' })
  assert.deepEqual(tachNguonGhiChu('Ghi chú cũ'), { thaoLuan: 'Ghi chú cũ', diemDanh: '' })
})
test('Expand a partial template without moving existing discussion', () => {
  const partial = chenVaoMuc('', MUC_BIEN_BAN[2], 'Ý kiến đã có')
  const full = themKhung(partial, MUC_BIEN_BAN)
  assert.ok(full.indexOf(MUC_BIEN_BAN[0].tieuDe) < full.indexOf(MUC_BIEN_BAN[2].tieuDe))
  assert.ok(full.indexOf('Ý kiến đã có') < full.indexOf(MUC_BIEN_BAN[3].tieuDe))
})
