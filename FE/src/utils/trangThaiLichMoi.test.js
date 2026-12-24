import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  canPhanHoiDoiLich,
  khopPhanHoi,
  trangThaiHienThi,
  khopLocLoiMoi,
  tenLoaiThamDu,
  coTheDoiPhanHoiLoiMoi,
  coTheMoiLaiLoiMoi,
} from './trangThaiLichMoi.js'

test('người chỉ nắm thông tin không được tính là việc cần phản hồi', () => {
  const muc = { batBuoc: false, conHan: true, dongY: null }
  assert.equal(canPhanHoiDoiLich(muc), false)
  assert.equal(khopPhanHoi(muc, 'nam-thong-tin'), true)
  for (const loc of ['cho', 'dong-y', 'tu-choi', 'het-han'])
    assert.equal(khopPhanHoi(muc, loc), false)
  assert.equal(khopPhanHoi(muc, ''), true)
})
test('người bắt buộc chỉ được tính là chưa phản hồi khi còn hạn', () => {
  assert.equal(canPhanHoiDoiLich({ batBuoc: true, conHan: true, dongY: null }), true)
  assert.equal(canPhanHoiDoiLich({ batBuoc: true, conHan: false, dongY: null }), false)
  assert.equal(khopPhanHoi({ batBuoc: true, conHan: false, dongY: true }, 'dong-y'), true)
  assert.equal(khopPhanHoi({ batBuoc: true, conHan: false, dongY: true }, 'het-han'), false)
})
test('hủy lịch không đồng nghĩa thu hồi lời mời hoặc hủy cả cuộc họp', () => {
  const muc = {
    trangThaiMoi: 'CHO_PHAN_HOI',
    trangThaiLich: 'DA_HUY',
    trangThaiCuocHop: 'DA_DUYET',
    coThePhanHoi: false,
  }
  assert.equal(trangThaiHienThi(muc), 'LICH_DA_HUY')
  assert.equal(khopLocLoiMoi(muc, 'DA_HUY'), true)
  assert.equal(khopLocLoiMoi(muc, 'CHO_PHAN_HOI'), false)
  assert.equal(trangThaiHienThi({ ...muc, trangThaiCuocHop: 'DA_HUY' }), 'CUOC_HOP_DA_HUY')
  assert.equal(trangThaiHienThi({ ...muc, trangThaiLich: 'DA_XAC_NHAN' }), 'TAM_DUNG')
  assert.equal(
    trangThaiHienThi({ ...muc, trangThaiLich: 'DA_XAC_NHAN', coThePhanHoi: true }),
    'CHO_PHAN_HOI',
  )
})
test('thu hồi và từ chối vẫn là trạng thái lời mời riêng biệt', () => {
  assert.equal(trangThaiHienThi({ trangThaiMoi: 'DA_HUY', trangThaiCuocHop: 'DA_HUY' }), 'DA_HUY')
  assert.equal(trangThaiHienThi({ trangThaiMoi: 'TU_CHOI', trangThaiLich: 'DA_HUY' }), 'TU_CHOI')
})

test('lời mời thường có nhãn bắt buộc, nắm thông tin và chưa phân loại riêng', () => {
  assert.equal(tenLoaiThamDu('BAT_BUOC'), 'Bắt buộc tham dự')
  assert.equal(tenLoaiThamDu('NAM_THONG_TIN'), 'Tham dự để nắm thông tin')
  assert.equal(tenLoaiThamDu(null), 'Chưa phân loại tham dự')
})
test('chỉ hiển thị đổi phản hồi khi backend cho phép và lời mời còn khả dụng', () => {
  for (const trangThaiMoi of ['CHO_PHAN_HOI', 'DA_XAC_NHAN', 'TU_CHOI']) {
    assert.equal(coTheDoiPhanHoiLoiMoi({ trangThaiMoi, coThePhanHoi: true }), true)
    assert.equal(coTheDoiPhanHoiLoiMoi({ trangThaiMoi, coThePhanHoi: false }), false)
  }
  assert.equal(coTheDoiPhanHoiLoiMoi({ trangThaiMoi: 'DA_HUY', coThePhanHoi: true }), false)
  assert.equal(
    coTheDoiPhanHoiLoiMoi({
      trangThaiMoi: 'DA_XAC_NHAN',
      coThePhanHoi: true,
      trangThaiLich: 'DA_HUY',
    }),
    false,
  )
})
test('mời lại khác nhắc email, không mở cho thành viên đang có lời mời hiệu lực', () => {
  for (const trangThaiMoi of ['DA_HUY', 'TU_CHOI']) {
    assert.equal(
      coTheMoiLaiLoiMoi({ trangThaiMoi, vaiTroTaiCuocHop: 'THAM_DU', coTheMoiLai: true }),
      true,
    )
  }
  assert.equal(
    coTheMoiLaiLoiMoi({
      trangThaiMoi: 'CHO_PHAN_HOI',
      vaiTroTaiCuocHop: 'THAM_DU',
      coTheMoiLai: true,
    }),
    false,
  )
  assert.equal(
    coTheMoiLaiLoiMoi({ trangThaiMoi: 'DA_HUY', vaiTroTaiCuocHop: 'CHU_TRI', coTheMoiLai: true }),
    false,
  )
  assert.equal(
    coTheMoiLaiLoiMoi({ trangThaiMoi: 'DA_HUY', vaiTroTaiCuocHop: 'THAM_DU', coTheMoiLai: false }),
    false,
  )
})
