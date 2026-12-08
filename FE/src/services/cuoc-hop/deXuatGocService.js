import { goiApiJson } from '../core/apiClient.js'

async function goi(duongDan, tuyChon) {
  return goiApiJson(duongDan, tuyChon, 'Không thực hiện được thao tác. Vui lòng thử lại.')
}

export function layNoiDungDeXuatGoc(cuocHopId, token, signal) {
  return goi(`/api/cuoc-hop/${cuocHopId}/de-xuat/noi-dung-goc`, { token, signal })
}
