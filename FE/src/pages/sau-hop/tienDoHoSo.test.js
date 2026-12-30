import test from 'node:test'
import assert from 'node:assert/strict'
import { goiY } from './phanPhoi.js'
import { chuaPhanPhoi, viecCuaToi, ghepHoSo } from './tienDoHoSo.js'

test('Thư ký phát hành biên bản, chủ trì phát hành kết luận', () => {
  const vanBan = [
    { loai: 'bien-ban', trangThai: 'DA_DUYET' },
    { loai: 'ket-luan', trangThai: 'DA_DUYET' },
  ]
  assert.deepEqual(viecCuaToi({ chuTri: false, vanBan }).map(v => v.loai), ['bien-ban'])
  assert.deepEqual(viecCuaToi({ chuTri: true, vanBan }).map(v => v.loai), ['ket-luan'])
})

test('Chỉ nhắc phân phối bản hiện hành, ưu tiên xử lý điều chỉnh', () => {
  const vb = { loai: 'ket-luan', ban: 2, trangThai: 'DA_PHAT_HANH', daCap: 0, tong: 5 }
  const hop = { chuTri: true, vanBan: [vb] }
  assert.equal(viecCuaToi(hop)[0].dich, 'phan-phoi-ket-luan')
  assert.equal(chuaPhanPhoi({ ...vb, daCap: 1 }), false)
  assert.equal(chuaPhanPhoi({ ...vb, trangThai: 'DA_THU_HOI' }), false)
  vb.dieuChinh = 'CHO_DUYET'
  assert.equal(viecCuaToi(hop)[0].nut, 'Xử lý')
})

test('Thành viên xem bản hiện hành dù chưa phân phối, không có việc quản lý', () => {
  const bb = { cuocHopId: 8, hieuLuc: { phienBan: 1, trangThai: 'HIEN_HANH' } }
  const kl = { cuocHopId: 8, hieuLuc: { phienBan: 2, trangThai: 'DA_THU_HOI' } }
  const [hop] = ghepHoSo([], [], [bb], [kl])
  assert.equal(hop.vanBan[0].duocTaiZip, false)
  assert.equal(hop.coBienBan, true)
  assert.equal(hop.coKetLuan, false)
  assert.deepEqual(hop.viec, [])
})

test('Gợi ý theo điểm danh hoặc bản trước đều loại khách và người đã có quyền', () => {
  const mau = {
    danhSach: [
      { ma: 'tv-1', daCap: [] },
      { ma: 'tv-2', daCap: ['bien-ban'] },
      { ma: 'tv-3', daCap: [] },
      { ma: 'kh-4', khach: true, daCap: [] },
    ],
    daDu: ['tv-1', 'tv-2', 'kh-4'],
    theoDoi: { 'bien-ban': { lanTruoc: [2, 3, 4] } },
  }
  assert.deepEqual(goiY(mau, ['bien-ban']), ['tv-1'])
  assert.deepEqual(goiY(mau, ['bien-ban'], true), ['tv-3'])
})
