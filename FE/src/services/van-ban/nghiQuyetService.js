import { goiApiJson } from '../core/apiClient.js'

async function goi(duongDan, tuyChon) {
  return goiApiJson(duongDan, tuyChon, 'Không thực hiện được thao tác. Vui lòng thử lại.')
}

export function goiNghiQuyet(cuocHopId, token, duongDan = '', tuyChon = {}) {
  return goi(`/api/cuoc-hop/${cuocHopId}/nghi-quyet${duongDan}`, { token, ...tuyChon })
}

export function layCuocHopCoNghiQuyet(token, signal) {
  return goi('/api/cuoc-hop/nghi-quyet/cua-toi', { token, signal })
}
