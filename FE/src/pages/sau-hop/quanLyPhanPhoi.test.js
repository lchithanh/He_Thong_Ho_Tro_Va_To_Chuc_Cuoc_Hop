import test from 'node:test'
import assert from 'node:assert/strict'
import { lenhGuiLai, hoiGuiLai, lenhThuHoi, locNguoi } from './quanLyPhanPhoi.js'

const an = { ma: 'tv-1', ten: 'Nguyễn An', daCap: ['bien-ban', 'ket-luan'] }
const binh = { ma: 'tv-2', ten: 'Bình', daCap: ['bien-ban'] }
const khach = { ma: 'kh-3', ten: 'Đạt', khach: true, tep: ['bien-ban'], daCap: ['bien-ban'] }
const mau = {
  danhSach: [an, binh, khach], banBienBan: 1, banKetLuan: 2,
  theoDoi: {
    'bien-ban': { daCap: { 'tv-1': { email: 'DA_GUI' } } },
    'ket-luan': { daCap: { 'tv-1': { email: 'LOI' } } },
  },
}

test('Tìm không dấu và lọc email lỗi theo từng văn bản', () => {
  assert.deepEqual(locNguoi(mau, 'nguyen', 'loi'), [an])
  assert.deepEqual(locNguoi(mau, 'dat', 'khach'), [khach])
  assert.deepEqual(locNguoi(mau, 'TV-2', 'noi-bo'), [binh])
  assert.deepEqual(locNguoi(mau, '', 'ket-luan'), [an])
})

test('Không tính thiếu quyền khách khi chưa có PDF hoặc bản chưa phát hành', () => {
  assert.deepEqual(locNguoi(mau, '', 'thieu'), [binh])
  assert.deepEqual(locNguoi({ ...mau, banKetLuan: 0 }, '', 'thieu'), [])
})

test('Thu hồi nhiều người theo cột, bỏ qua quyền đã bị gỡ và hàng ngoài bộ lọc', () => {
  const chon = { 'bien-ban': ['tv-1', 'tv-2', 'kh-3'], 'ket-luan': ['tv-2'] }
  assert.deepEqual(lenhThuHoi(mau, [an, binh], chon), [
    { thuHoi: true, vanBan: ['bien-ban'], nguoiNhan: ['tv-1', 'tv-2'] },
  ])
})

test('Không mở rộng phạm vi thu hồi khi chọn khác cột trên hai hàng', () => {
  const chon = { 'bien-ban': ['kh-3'], 'ket-luan': ['tv-1'] }
  assert.deepEqual(lenhThuHoi(mau, mau.danhSach, chon), [
    { thuHoi: true, vanBan: ['bien-ban'], nguoiNhan: ['kh-3'] },
    { thuHoi: true, vanBan: ['ket-luan'], nguoiNhan: ['tv-1'] },
  ])
})

test('Gửi lại đúng văn bản và người nhận, liên kết không bắt buộc', () => {
  const lenh = lenhGuiLai(mau, khach, 'bien-ban')
  assert.deepEqual(lenh, {
    guiLai: true, email: true, kemLienKet: false,
    nguoiNhan: ['kh-3'], vanBan: ['bien-ban'],
  })
  assert.match(hoiGuiLai(mau, khach, 'bien-ban', lenh), /Biên bản v1/)
  const congKhai = { ...mau, lienKet: 'https://example.org/ho-so', congKhach: 'https://example.org/khach' }
  assert.equal(lenhGuiLai(congKhai, an, 'ket-luan').kemLienKet, true)
})
