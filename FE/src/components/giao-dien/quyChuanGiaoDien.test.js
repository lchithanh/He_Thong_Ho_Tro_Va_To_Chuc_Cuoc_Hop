import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as moi from './quyChuanGiaoDien.js'
import * as cu from '../giaoDienPhongHop.js'
import { chuanHoaTimKiem, khopTuKhoa } from '../../utils/timKiem.js'
import { chuanHoaTimKiem as chuanHoaLich } from '../../lich-hop/lichHopHienThi.js'
import { TEN_HINH_THUC } from '../../utils/nhanCuocHop.js'

test('Giữ các export và class Tailwind tương thích với phân hệ cũ', () => {
  assert.deepEqual(Object.keys(cu).sort(), Object.keys(moi).sort())
  for (const key of Object.keys(moi)) assert.equal(cu[key], moi[key])
  for (const key of ['LOP_NUT_CHINH', 'LOP_NUT_PHU', 'LOP_TRUONG']) {
    assert.match(moi[key], /min-h-11/)
  }
  assert.match(moi.LOP_NUT_CHINH, /disabled:opacity-60/)
  assert.match(moi.LOP_NUT_CHINH, /phong-toi:/)
})

test('Tìm chức năng tiếng Việt không dấu giữ nguyên quy tắc', () => {
  assert.equal(moi.khopTuKhoa('Hồ sơ chờ duyệt', 'ho so'), true)
  assert.equal(moi.khopTuKhoa('Đối soát kho tệp', 'doi soat'), true)
  assert.equal(moi.khopTuKhoa('Đề xuất', 'phát hành'), false)
})

test('Các biến thể trường biểu mẫu giữ nguyên class Tailwind', () => {
  assert.equal(moi.LOP_TRUONG_BIEU_MAU, 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2')
  assert.equal(moi.LOP_TRUONG_BIEU_MAU_TOI, moi.LOP_TRUONG_BIEU_MAU + ' phong-toi:truong-phong-hop')
})

test('Lịch họp, menu và tài liệu dùng cùng quy tắc tìm kiếm', () => {
  assert.equal(chuanHoaLich, chuanHoaTimKiem)
  assert.equal(moi.khopTuKhoa, khopTuKhoa)
  assert.equal(chuanHoaTimKiem('  ĐÁNH GIÁ KẾ HOẠCH  '), 'danh gia ke hoach')
  assert.equal(chuanHoaTimKiem(null), '')
  assert.equal(khopTuKhoa('Họp trực tuyến', 'hop truc tuyen'), true)
  assert.equal(TEN_HINH_THUC.TRUC_TIEP, 'Trực tiếp')
  assert.equal(TEN_HINH_THUC.TRUC_TUYEN, 'Trực tuyến')
})
