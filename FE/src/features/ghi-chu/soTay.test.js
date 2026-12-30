import test from 'node:test'
import assert from 'node:assert/strict'
import {
  deMucKeHoach,
  dsChuDe,
  dsNguoiHop,
  dongNhatKy,
  nhomXemTruoc,
  phanBienBan,
  phimGhi,
  taoDuLieuGhiNhan,
} from './soTay.js'

test('Chủ đề từ mục nghị trình rõ ràng và chủ đề đã ghi, không lấy đoạn văn thường', () => {
  assert.deepEqual(deMucKeHoach('Mô tả cuộc họp\nI. Mở đầu\n2) Thảo luận\n- Kết quả\nI. Mở đầu'), [
    'I. Mở đầu',
    '2) Thảo luận',
    '- Kết quả',
  ])
  assert.deepEqual(dsChuDe('1. Mở đầu', [{ chuDe: '1. Mở đầu' }, { chuDe: 'Khác' }]), [
    '1. Mở đầu',
    'Khác',
  ])
})
test('Nhật ký giữ thứ tự, ID riêng và nhóm liền kề theo chủ đề/người', () => {
  const notes = [
    { ghiChuId: 2, chuDe: 'A', nguoiPhatBieu: 'Lan' },
    { ghiChuId: 3, chuDe: 'A', nguoiPhatBieu: 'Lan' },
    { ghiChuId: 4, chuDe: 'B', nguoiPhatBieu: 'Lan' },
    { ghiChuId: 5, chuDe: 'A', nguoiPhatBieu: 'Lan' },
  ]
  const rows = dongNhatKy(notes)
  assert.deepEqual(
    rows.map((n) => n.ghiChuId),
    [2, 3, 4, 5],
  )
  assert.deepEqual(
    rows.map((n) => n.doiChuDe),
    [true, false, true, true],
  )
  assert.deepEqual(
    rows.map((n) => n.hienNguoi),
    [true, false, true, true],
  )
  assert.equal(notes[0].thuTu, undefined)
})
test('Ưu tiên chủ trì và người đang có mặt, không đổi thứ tự mảng nguồn', () => {
  const ds = [
    { hoTen: 'An', trangThaiMoi: 'TU_CHOI' },
    { hoTen: 'Bình' },
    { hoTen: 'Chi', trangThaiThamDu: 'CO_MAT' },
    { hoTen: 'Dũng', vaiTroTaiCuocHop: 'CHU_TRI' },
  ]
  assert.deepEqual(
    dsNguoiHop(ds).map((n) => n.hoTen),
    ['Dũng', 'Chi', 'Bình'],
  )
  assert.equal(ds[0].hoTen, 'An')
})
test('Ghi ý kiến và quyết định tách riêng; xem trước giữ nội dung gốc', () => {
  const a = taoDuLieuGhiNhan(' A ', 'Lan', ' Ý kiến ', false)
  const b = taoDuLieuGhiNhan('A', 'Chủ trì', ' Quyết định ', true)
  assert.deepEqual(a, { chuDe: 'A', nguoiPhatBieu: 'Lan', yKienChinh: 'Ý kiến', noiDungChot: '' })
  assert.deepEqual(b, {
    chuDe: 'A',
    nguoiPhatBieu: 'Chủ trì',
    yKienChinh: '',
    noiDungChot: 'Quyết định',
  })
  assert.deepEqual(nhomXemTruoc([a, b]), [{ chuDe: 'A', yKien: [a], chot: [b] }])
})
test('Enter lưu, Shift+Enter xuống dòng và không lưu khi bộ gõ đang ghép ký tự', () => {
  assert.equal(phimGhi({ key: 'Enter' }), true)
  assert.equal(phimGhi({ key: 'Enter', shiftKey: true }), false)
  assert.equal(phimGhi({ key: 'Enter', nativeEvent: { isComposing: true } }), false)
  assert.equal(phimGhi({ key: 'Enter', keyCode: 229 }), false)
  assert.equal(phimGhi({ key: 'Enter', altKey: true }), false)
})


test('Phần theo lần ghi đầu, ghi chú chung không chiếm số và phần chỉ có chốt giữ đúng số', () => {
  const a = { chuDe: ' Kinh phí ', yKienChinh: 'A' }
  const b = { chuDe: 'Nhân sự', noiDungChot: 'B' }
  const c = { chuDe: 'Kinh phí', yKienChinh: 'C', noiDungChot: 'D' }
  const ds = phanBienBan([a, { chuDe: null, yKienChinh: 'Chung' }, b, c])
  assert.deepEqual(ds.map((n) => n.tieuDe), ['Phần 1 – Kinh phí', 'Nội dung chung', 'Phần 2 – Nhân sự'])
  assert.deepEqual(ds[0].yKien, [a, c])
  assert.deepEqual(ds[0].chot, [c])
  assert.deepEqual(ds[2].yKien, [])
  assert.deepEqual(ds[2].chot, [b])
  assert.deepEqual(phanBienBan([]), [])
})
