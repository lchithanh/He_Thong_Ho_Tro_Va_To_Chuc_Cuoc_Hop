import test from 'node:test'
import assert from 'node:assert/strict'
import { xepDoiLich, loaiThayDoi } from './uuTienDoiLich.js'

test('Chủ trì chưa trả lời được ưu tiên theo hạn, bỏ qua lịch chỉ thông báo và đã phản hồi', () => {
  const chung = { conHan: true, laChuTri: true, hanPhanHoi: '2026-12-22T08:00' }
  const ds = [{ batBuoc:false }, { dongY:false }, { dongY:true }, { conHan:false },
    { laChuTri:false }, { hanPhanHoi:'2026-12-23T10:00' }, {}]
    .map((m,id)=>({...chung,...m,id}))
  assert.deepEqual(ds.sort(xepDoiLich).slice(0,3).map(m=>m.id), [6,5,4])
})
test('Phân biệt đổi phòng do bảo trì với thay đổi thời gian', () => {
  const m = {tenPhongCu:'A',tenPhongMoi:'B',batDauCu:'08:00',batDauMoi:'08:00'}
  assert.equal(loaiThayDoi(m),'Đổi phòng · Giữ nguyên giờ')
  assert.equal(loaiThayDoi({...m,ketThucMoi:'10:00'}),'Đổi giờ và phòng')
  assert.equal(loaiThayDoi({...m,tenPhongMoi:'A',batDauMoi:'09:00'}),'Đổi thời gian')
})
