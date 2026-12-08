import { goiApiJson } from '../core/apiClient.js'

async function goi(duongDan, tuyChon) {
  return goiApiJson(duongDan, tuyChon, 'Không thực hiện được thao tác. Vui lòng thử lại.')
}

export function xemLoiMoiKhach(ma, signal) {
  return goi('/api/loi-moi-khach', { headers: { 'X-Ma-Loi-Moi': ma }, signal, cache: 'no-store' })
}

export function phanHoiLoiMoiKhach(ma, thamDu, lichHopId) {
  return goi('/api/loi-moi-khach/phan-hoi', {
    method: 'POST', headers: { 'X-Ma-Loi-Moi': ma }, duLieu: { thamDu, lichHopId },
  })
}
