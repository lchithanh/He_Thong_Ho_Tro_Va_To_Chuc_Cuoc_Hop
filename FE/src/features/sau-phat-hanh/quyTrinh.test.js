import test from 'node:test'
import assert from 'node:assert/strict'
import { buocTiepTheo } from './quyTrinh.js'

test('Thư ký trình, chủ trì chỉ xem xét', () => {
  assert.equal(buocTiepTheo(null, false), 'TRINH')
  assert.equal(buocTiepTheo('CHO_DUYET', false), 'CHO')
  assert.equal(buocTiepTheo('CHO_DUYET', true), 'XEM')
})
test('Chủ trì giao, thư ký nhận và trình lại', () => {
  assert.equal(buocTiepTheo(null, true), 'GIAO')
  assert.equal(buocTiepTheo('CHO_TIEP_NHAN', false), 'NHAN')
  assert.equal(buocTiepTheo('DANG_XU_LY', false), 'SUA')
  assert.equal(buocTiepTheo('CAN_SUA', false), 'SUA')
})
test('Kết thúc yêu cầu cho phép mở hồ sơ tiếp theo', () => {
  for (const state of ['DA_DUYET', 'TU_CHOI', 'HUY']) {
    assert.equal(buocTiepTheo(state, false), 'TRINH')
    assert.equal(buocTiepTheo(state, true), 'GIAO')
  }
})
