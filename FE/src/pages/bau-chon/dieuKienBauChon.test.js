import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  kiemTraPhieuHopLe,
  locUngVienTheoNguon,
  taoCauHinhVong,
  khopVong,
} from './dieuKienBauChon.js'

test('Không cho bỏ phiếu trống hoặc chọn vượt giới hạn', () => {
  for (const kieu of ['FREE', 'MAX_N', 'EXACT_N']) {
    assert.equal(kiemTraPhieuHopLe(0, 2, kieu), false)
    assert.equal(kiemTraPhieuHopLe(3, 2, kieu), false)
    assert.equal(kiemTraPhieuHopLe(2, 2, kieu), true)
  }
})

test('Chỉ chế độ tự do và tối đa N cho phép chọn ít hơn giới hạn', () => {
  assert.equal(kiemTraPhieuHopLe(1, 2, 'FREE'), true)
  assert.equal(kiemTraPhieuHopLe(1, 2, 'MAX_N'), true)
  assert.equal(kiemTraPhieuHopLe(1, 2, 'EXACT_N'), false)
})

test('Lọc ứng viên theo ID dù đối tượng trong hai danh sách khác nhau', () => {
  const an = { nguoiDungId: 1 }
  const binh = { nguoiDungId: 2 }
  const duLieu = { thanhVien: [{ ...an }], ungVienCoTheChon: [binh, an] }
  assert.deepEqual(locUngVienTheoNguon(duLieu, 'inside'), [an])
  assert.deepEqual(locUngVienTheoNguon(duLieu, 'outside'), [binh])
  assert.deepEqual(locUngVienTheoNguon(duLieu, 'all'), [binh, an])
  assert.deepEqual(locUngVienTheoNguon({ thanhVien: [an] }, 'all'), [an])
})

test('Vòng tự do kế tiếp lấy số người trúng ở vòng trước và giữ nguyên cấu hình nhập', () => {
  const vong = Object.freeze({ kieuLuaChon: 'FREE', soNguoiDuocChon: 3 })
  const cacVong = [vong, vong, { kieuLuaChon: 'MAX_N', soLuaChonMoiPhieu: 2 }]
  assert.deepEqual(
    taoCauHinhVong(cacVong, 9).map((muc) => muc.soLuaChonMoiPhieu),
    [9, 3, 2],
  )
  assert.equal(taoCauHinhVong([vong], 0)[0].soLuaChonMoiPhieu, 1)
})

test('Bộ lọc vẫn tìm thấy vòng chờ phân định và phân biệt đề cử với cuộc đã dừng', () => {
  const muc = {
    cuocBau: {},
    cacVong: [{ vong: { trangThai: 'CHO_PHAN_DINH' } }, { vong: { trangThai: 'DA_CHOT' } }],
  }
  assert.equal(khopVong(muc, 'CHO_PHAN_DINH'), true)
  assert.equal(khopVong(muc, 'da-chot'), true)
  muc.cuocBau.trangThaiDeCu = 'DANG_DE_CU'
  assert.equal(khopVong(muc, 'da-chot'), false)
  assert.equal(khopVong(muc, 'DANG_DE_CU'), true)
  muc.cuocBau.trangThaiDeCu = 'DA_HUY'
  assert.equal(khopVong(muc, 'da-chot'), true)
})
