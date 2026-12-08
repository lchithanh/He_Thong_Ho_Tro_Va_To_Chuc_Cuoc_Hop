import { goiApiJson } from '../core/apiClient.js'
const URL_HOP_THU = '/api/hop-thu'

export async function taiTrangHopThu(token, nhomId, trang, signal, coTrang = 50) {
  const query = new URLSearchParams({ trang, coTrang })
  if (nhomId != null) query.set('nhomId', nhomId)
  return goiApiJson(URL_HOP_THU + '?' + query, { token, signal }, 'Không tải được thông báo.')
}

export function danhDauDaDoc(id, nhomId, token) {
  const url = id == null ? URL_HOP_THU : URL_HOP_THU + '/' + id
  return goiApiJson(url + '/da-doc' + (id == null && nhomId != null ? '?nhomId=' + nhomId : ''), { token, method: 'PUT' }, 'Không cập nhật được thông báo.')
}
