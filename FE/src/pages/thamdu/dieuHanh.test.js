import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dongHo, mocThamDu, tyLeHop } from './dieuHanh.js'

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
