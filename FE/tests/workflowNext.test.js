import test from 'node:test'
import assert from 'node:assert/strict'
import { nextPlanTab, nextAfterMeeting } from '../src/utils/workflowNext.js'

test('only accessible next planning actions are proposed', () => {
  assert.equal(nextPlanTab({ buocXuLyHienTai: 'LAP_KE_HOACH', duocLapKeHoach: true }, 1), 'ke-hoach')
  assert.equal(nextPlanTab({ buocXuLyHienTai: 'LAP_KE_HOACH', duocLapKeHoach: false }, 1), 'lich-su')
  assert.equal(nextPlanTab({ nguoiDangXuLyId: 1 }, '1'), 'ke-hoach')
  assert.equal(nextPlanTab({ nguoiDangXuLyId: 2 }, 1), 'lich-su')
  assert.equal(nextPlanTab({ yeuCauChoGuiCapTrenId: 4 }, 1), 'ke-hoach')
})
test('approved plan needs confirmed schedule and organizing permission for invitations', () => {
  const plan = { buocXuLyHienTai: 'THU_KY_TO_CHUC', trangThai: 'DA_DUYET', duocToChuc: true, coLichDaXacNhan: true }
  assert.equal(nextPlanTab(plan, 1), 'loi-moi')
  assert.equal(nextPlanTab({ ...plan, coLichDaXacNhan: false }, 1), 'ke-hoach')
  assert.equal(nextPlanTab({ ...plan, duocToChuc: false }, 1), 'ke-hoach')
  assert.equal(nextPlanTab({ ...plan, trangThai: 'DA_HUY' }, 1), 'thong-tin')
  assert.equal(nextPlanTab({ trangThai: 'TU_CHOI' }, 1), 'thong-tin')
  assert.equal(nextPlanTab(null, 1), 'thong-tin')
})
test('ending meeting navigates by actual meeting role', () => {
  assert.deepEqual(nextAfterMeeting({ laThuKyToChuc: true }), { tab: 'bien-ban', chiXem: false })
  assert.deepEqual(nextAfterMeeting({ laChuTri: true }), { tab: 'bien-ban', chiXem: true })
  assert.deepEqual(nextAfterMeeting({}), { menu: 'ho-so-sau-hop' })
})
