import test from 'node:test'
import assert from 'node:assert/strict'
import { xemLoiMoiKhach, phanHoiLoiMoiKhach } from './nghiepVuCuocHopApi.js'

test('Thông tin phiên khách không xuất hiện trên URL hoặc JWT nội bộ', async t => {
  const mock = t.mock.method(globalThis,'fetch',async()=>Response.json({}))
  await xemLoiMoiKhach('session:8')
  const [url,options] = mock.mock.calls[0].arguments
  assert.equal(url,'/api/loi-moi-khach')
  assert.equal(options.headers.get('X-Ma-Loi-Moi'),'session:8')
  assert.equal(options.headers.has('Authorization'),false)
  assert.equal(options.cache,'no-store')
})
test('Đổi phản hồi kèm đăng ký nhận lịch mới và trạng thái gốc', async t => {
  const mock = t.mock.method(globalThis,'fetch',async()=>Response.json({}))
  await phanHoiLoiMoiKhach('session:8',false,null,true,'DONG_Y')
  assert.deepEqual(JSON.parse(mock.mock.calls[0].arguments[1].body),
    { thamDu:false, lichHopId:null, nhanDoiLich:true, trangThaiCu:'DONG_Y' })
})
