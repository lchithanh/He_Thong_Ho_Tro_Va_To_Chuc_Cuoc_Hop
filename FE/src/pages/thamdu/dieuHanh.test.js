import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dongHo, mocThamDu, tyLeHop, duLieuTyLeYeuCau } from './dieuHanh.js'

test('Đồng hồ không âm, không quay vòng sau 24 giờ',()=>{
  assert.equal(dongHo(-10),'00:00:00')
  assert.equal(dongHo(90061000),'25:01:01')
  assert.equal(dongHo(NaN),'—')
})

test('Dùng tổng số người mời và không làm tròn lên ngưỡng',()=>{
  assert.equal(tyLeHop({coMat:3,tongMoi:5}),60)
  assert.equal(tyLeHop({coMat:2,tongMoi:3}),66.6)
  assert.equal(tyLeHop({coMat:0,tongMoi:0}),null)
})

test('Sắp xếp mốc mới trước, gộp mốc trùng, bỏ giờ sai',()=>{
  const luc='2026-12-12T10:30:00'
  const ds=mocThamDu([{hoTen:'Lan',thoiGianDiemDanh:luc,thoiGianTuDiemDanh:luc,thoiGianRoiCuocHop:'2026-12-12T10:59:00'},
    {hoTen:'An',thoiGianDiemDanh:'lỗi'}])
  assert.deepEqual(ds.map(m=>m.ten),['Rời họp','Tự điểm danh'])
})

test('Điều kiện tham dự không đếm khách/người nắm thông tin ngoài mẫu số', () => {
  assert.deepEqual(duLieuTyLeYeuCau({ coMat: 8, tongMoi: 10, coMatTinhTyLe: 2, tongTinhTyLe: 5, tyLeToiThieu: 60 }),
    { tong: 5, coMat: 2, nguong: 60, tyLe: 40, canThem: 1 })
  assert.equal(duLieuTyLeYeuCau({coMat: 8, tongMoi: 10}), null)
  assert.equal(duLieuTyLeYeuCau({coMatTinhTyLe: 0, tongTinhTyLe: 0, tyLeToiThieu: 0}).tyLe, null)
})
