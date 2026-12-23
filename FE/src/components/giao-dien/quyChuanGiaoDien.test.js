import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as moi from './quyChuanGiaoDien.js'
import * as cu from '../giaoDienPhongHop.js'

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
