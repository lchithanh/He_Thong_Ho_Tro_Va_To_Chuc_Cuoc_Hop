import test from 'node:test'
import assert from 'node:assert/strict'
import { layTrangThaiHienThiCuocHop } from '../../api/cuocHopApi.js'
import { canChinhSuaKeHoach, layNhanTrangThaiHoSo, khopTrangThaiHoSo } from './hienThiDeXuat.js'

test('kế hoạch bị từ chối vẫn đóng cho đến khi được phép mở lại', () => {
  const hoSo = {
    trangThai: 'TU_CHOI',
    buocXuLyHienTai: 'KET_THUC',
    duocLapKeHoach: false,
    phanHoiKeHoach: { trangThai: 'TU_CHOI' },
  }
  assert.equal(layTrangThaiHienThiCuocHop(hoSo), 'TU_CHOI')
  assert.equal(canChinhSuaKeHoach(hoSo), false)
})
test('hồ sơ mở lại được lọc vào nhóm cần chỉnh sửa và có nhãn riêng', () => {
  const hoSo = {
    trangThai: 'DANG_CHUAN_BI',
    buocXuLyHienTai: 'LAP_KE_HOACH',
    duocLapKeHoach: true,
    phanHoiKeHoach: { trangThai: 'MO_LAI' },
  }
  assert.equal(canChinhSuaKeHoach(hoSo), true)
  assert.equal(layTrangThaiHienThiCuocHop(hoSo), 'TRA_LAI')
  assert.equal(layNhanTrangThaiHoSo(hoSo), 'MO_LAI')
  assert.equal(khopTrangThaiHoSo(hoSo, 'TRA_LAI'), true)
  assert.equal(khopTrangThaiHoSo(hoSo, 'MO_LAI'), true)
  assert.equal(canChinhSuaKeHoach({ ...hoSo, duocLapKeHoach: false }), false)
})
test('yêu cầu chỉnh sửa thông thường vẫn hoạt động', () => {
  const hoSo = {
    trangThai: 'DANG_CHUAN_BI',
    buocXuLyHienTai: 'LAP_KE_HOACH',
    duocLapKeHoach: true,
    phanHoiKeHoach: { trangThai: 'TRA_LAI' },
  }
  assert.equal(layNhanTrangThaiHoSo(hoSo), 'TRA_LAI')
  assert.equal(canChinhSuaKeHoach(hoSo), true)
})
