import test from 'node:test'
import assert from 'node:assert/strict'
import { khoang, tongHop } from './baoCao.js'

test('Giới hạn kỳ báo cáo theo lịch, kể cả năm nhuận', () => {
  assert.deepEqual(khoang('2024-02-11', 'thang'), ['2024-02-01', '2024-02-29'])
  assert.deepEqual(khoang('2026-11-30', 'quy'), ['2026-10-01', '2026-12-31'])
  assert.deepEqual(khoang('2026-01-01', 'nam'), ['2026-01-01', '2026-12-31'])
})

const hs = { cuocHopId: 1, ngayTao: '2026-12-31T23:59:59', nguoiChuTriId: 2, tenPhongBanChuTri: 'A',
  trangThai: 'DA_KET_THUC', coMatKhiBatDau: 3, tongMoiKhiBatDau: 4 }

test('Cộng lượt mời và có mặt, bỏ mẫu thiếu, giữ số 0, mỗi cuộc chỉ tính dời lịch một lần', () => {
  const lich = { cuocHopId: 1, laLichDoi: true, trangThai: 'DA_XAC_NHAN' }
  const bc = tongHop([hs, { ...hs, cuocHopId: 2, coMatKhiBatDau: 0, tongMoiKhiBatDau: 2 },
    { ...hs, cuocHopId: 3, coMatKhiBatDau: null }], [lich, lich, { ...lich, cuocHopId: 2, trangThai: 'DE_XUAT' }], ['', ''])
  const so = Object.fromEntries(bc.so)
  assert.equal(so['Tỷ lệ tham dự'], '50%')
  assert.equal(so['Vắng mặt'], 3)
  assert.equal(so['Đã dời lịch'], 1)
})

test('Giao của ngày tạo, phòng ban và vai trò, thiếu lịch không báo 0', () => {
  const bc = tongHop([hs, { ...hs, nguoiChuTriId: 3 }, { ...hs, tenPhongBanChuTri: 'B' },
    { ...hs, ngayTao: '2027-01-01' }], null, khoang('2026-12-31', 'ngay'), 'A', 'nguoiChuTriId', 2, 'LANH_DAO')
  assert.equal(bc.dong.length, 1)
  assert.equal(Object.fromEntries(bc.so)['Tôi chủ trì'], 1)
  assert.equal(bc.dong[0][7], '—')
  assert.equal(Object.fromEntries(tongHop([], null, ['', '']).so)['Tỷ lệ tham dự'], '—')
})
