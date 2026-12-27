import { test } from 'node:test'
import assert from 'node:assert/strict'
import { xepLichTrongNgay } from './lichHopHienThi.js'

const day = new Date(2026, 11, 9)
const event = (id, start, end) => ({
  lichHopId: id,
  thoiGianBatDau: '2026-12-09T' + start + ':00',
  thoiGianKetThuc: '2026-12-09T' + end + ':00',
})
test('overlapping meetings share columns, independent meetings keep full width', () => {
  const items = xepLichTrongNgay(
    [event(1, '08:00', '09:00'), event(2, '08:30', '10:00'), event(3, '11:00', '12:00')],
    day,
  )
  assert.deepEqual(
    items.map((m) => [m.cot, m.soCot]),
    [
      [0, 2],
      [1, 2],
      [0, 1],
    ],
  )
})
test('cross-midnight meeting is clipped to current day', () => {
  const items = xepLichTrongNgay(
    [{ ...event(1, '08:00', '09:00'), thoiGianBatDau: '2026-12-08T23:20:00' }],
    day,
  )
  assert.equal(items[0].batDau, 0)
  assert.equal(items[0].ketThuc, 540)
})

import {
  danhSachNgayLich,
  chuyenKhoangLich,
  chuanHoaTimKiem,
  soHangLich,
  maNgay,
} from './lichHopHienThi.js'
test('lịch tháng phủ đủ các tuần, bắt đầu thứ hai', () => {
  const ngay = danhSachNgayLich(new Date(2026, 11, 9), 'thang')
  assert.equal(maNgay(ngay[0]), '2026-11-30')
  assert.equal(maNgay(ngay.at(-1)), '2027-01-03')
  assert.equal(ngay.length, 35)
})
test('chuyển tháng từ ngày 31 kẹp đúng ngày cuối tháng nhuận', () => {
  assert.equal(maNgay(chuyenKhoangLich(new Date(2028, 0, 31), 'thang', 1)), '2028-02-29')
})
test('tìm kiếm tiếng Việt không dấu', () => {
  assert.equal(chuanHoaTimKiem('  ĐỀ XUẤT HỌP  '), 'de xuat hop')
})
test('lịch ngang dùng cụm trùng lớn nhất thay vì cụm đầu tiên', () => {
  assert.equal(soHangLich([{ soCot: 1 }, { soCot: 3 }, { soCot: 2 }]), 3)
  assert.equal(soHangLich([]), 1)
})
test('bỏ thời gian sai và khoảng thời gian rỗng', () => {
  assert.equal(
    xepLichTrongNgay(
      [
        { lichHopId: 3 },
        {
          lichHopId: 4,
          thoiGianBatDau: '2026-12-09T09:00:00',
          thoiGianKetThuc: '2026-12-09T08:00:00',
        },
      ],
      new Date(2026, 11, 9),
    ).length,
    0,
  )
})

import { canhBaoPhongLich, trangThaiLich } from './lichHopHienThi.js'
test('cảnh báo sự cố phòng trên lịch đã xác nhận hoặc đề xuất', () => {
  const lich = { trangThai: 'DA_XAC_NHAN', trangThaiPhongHop: 'BAO_TRI' }
  assert.equal(canhBaoPhongLich(lich), 'Phòng đang bảo trì')
  assert.match(trangThaiLich(lich).ten, /Đã xác nhận · Phòng đang bảo trì/)
  assert.equal(lich.trangThai, 'DA_XAC_NHAN')
  assert.equal(
    canhBaoPhongLich({ trangThai: 'DE_XUAT', trangThaiPhongHop: 'NGUNG_SU_DUNG' }),
    'Phòng ngừng sử dụng',
  )
})
test('không báo sự cố cho lịch cũ đã hủy, trực tuyến hay phòng đã sẵn sàng', () => {
  assert.equal(canhBaoPhongLich({ trangThai: 'DA_HUY', trangThaiPhongHop: 'BAO_TRI' }), '')
  assert.equal(canhBaoPhongLich({ trangThai: 'THAY_THE', trangThaiPhongHop: 'BAO_TRI' }), '')
  assert.equal(canhBaoPhongLich({ trangThai: 'DA_XAC_NHAN' }), '')
  assert.equal(canhBaoPhongLich({ trangThai: 'DA_XAC_NHAN', trangThaiPhongHop: 'SAN_SANG' }), '')
})
