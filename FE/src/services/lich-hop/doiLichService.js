import { goiApiJson } from '../core/apiClient.js'

async function goi(duongDan, tuyChon) {
  return goiApiJson(duongDan, tuyChon, 'Không thực hiện được thao tác. Vui lòng thử lại.')
}

export function doiLichHop(lichHopId, token, duLieu) {
  return goi(`/api/lich-hop/${lichHopId}/doi-lich`, { token, method: 'POST', duLieu })
}

export function layLoiMoiDoiLich(token, signal) {
  return goi('/api/lich-hop/doi-lich/cua-toi', { token, signal })
}

export function layEmailDoiLich(lichHopId, token, signal) {
  return goi(`/api/lich-hop/${lichHopId}/doi-lich/email`, { token, signal })
}

export function guiLaiEmailDoiLich(lichHopId, token) {
  return goi(`/api/lich-hop/${lichHopId}/doi-lich/email/gui-lai`, { method: 'POST', token })
}

export function layDoiLichCanXuLy(token, signal) {
  return goi('/api/lich-hop/doi-lich/can-xu-ly', { token, signal })
}

export function phanHoiDoiLich(lichHopId, dongY, token) {
  return goi(`/api/lich-hop/${lichHopId}/doi-lich/phan-hoi`, { token, method: 'PUT', duLieu: { dongY } })
}

export async function xemTienDoDoiLich(lichHopId, token, signal) {
  const tienDo = await goi(`/api/lich-hop/${lichHopId}/doi-lich/phan-hoi`, { token, signal })
  const { tong, dongY, tuChoi } = tienDo
  const duocChot = tienDo.duocChot ?? (
    [tong, dongY, tuChoi].every(Number.isInteger) && dongY === tong && tuChoi === 0
  )
  return { ...tienDo, duocChot }
}

export function layNhatKyDoiLich(token, signal) {
  return goi('/api/lich-hop/doi-lich/nhat-ky', { token, signal })
}
