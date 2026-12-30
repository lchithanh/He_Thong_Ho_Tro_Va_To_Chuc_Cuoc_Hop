import test from 'node:test'
import assert from 'node:assert/strict'
import { useMoThongBao } from './useMoThongBao.js'
import { docUrl } from './dieuHuongUrl.js'

test('Thông báo hồ sơ sau họp mở đúng phòng lưu trữ', () => {
  let dich
  const { moThongBao } = useMoThongBao({ moPhongHop: (id) => { dich = docUrl('#cuoc-hop/' + id) } })
  moThongBao({ cuocHopId: 405, loai: 'HO_SO_SAU_HOP' })
  assert.equal(dich.id, 405)
  assert.equal(dich.tab, 'luu-tru')
})
