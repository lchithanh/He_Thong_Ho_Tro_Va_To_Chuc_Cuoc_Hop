import { goiApiJson } from '../core/apiClient.js'

async function goi(duongDan, tuyChon) {
  return goiApiJson(duongDan, tuyChon, 'Không thực hiện được thao tác. Vui lòng thử lại.')
}

export function goiBauChon(cuocHopId, token, duongDan = '', tuyChon = {}) {
  return goi(`/api/cuoc-hop/${cuocHopId}/bau-chon${duongDan}`, { token, ...tuyChon })
}

export function layLuotCanBau(token, signal) {
  return goi('/api/bau-chon/can-bo-phieu', { token, signal })
}

export function layKetQuaBauChonCuaToi(token, signal) {
  return goi('/api/bau-chon/ket-qua-cua-toi', { token, signal })
}
