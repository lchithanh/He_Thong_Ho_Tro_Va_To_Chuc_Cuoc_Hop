import { docPhanHoiJson, goiApi } from './apiClient.js'

async function goi(duongDan, tuyChon) {
  const response = await goiApi(duongDan, tuyChon)
  return docPhanHoiJson(response, 'Không thực hiện được thao tác. Vui lòng thử lại.')
}

export function goiBauChon(cuocHopId, token, duongDan = '', tuyChon = {}) {
  return goi(`/api/cuoc-hop/${cuocHopId}/bau-chon${duongDan}`, { token, ...tuyChon })
}

export function goiNghiQuyet(cuocHopId, token, duongDan = '', tuyChon = {}) {
  return goi(`/api/cuoc-hop/${cuocHopId}/nghi-quyet${duongDan}`, { token, ...tuyChon })
}

export function xemLoiMoiKhach(ma, signal) {
  return goi('/api/loi-moi-khach', { headers: { 'X-Ma-Loi-Moi': ma }, signal, cache: 'no-store' })
}

export function phanHoiLoiMoiKhach(ma, thamDu, lichHopId) {
  return goi('/api/loi-moi-khach/phan-hoi', {
    method: 'POST', headers: { 'X-Ma-Loi-Moi': ma }, duLieu: { thamDu, lichHopId },
  })
}

export function doiLichHop(lichHopId, token, duLieu) {
  return goi(`/api/lich-hop/${lichHopId}/doi-lich`, { token, method: 'POST', duLieu })
}

export function layCuocHopCoNghiQuyet(token, signal) {
  return goi('/api/cuoc-hop/nghi-quyet/cua-toi', { token, signal })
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

export function layNoiDungDeXuatGoc(cuocHopId, token, signal) {
  return goi(`/api/cuoc-hop/${cuocHopId}/de-xuat/noi-dung-goc`, { token, signal })
}

export function layNhatKyDoiLich(token, signal) {
  return goi('/api/lich-hop/doi-lich/nhat-ky', { token, signal })
}

export function layLuotCanBau(token, signal) {
  return goi('/api/bau-chon/can-bo-phieu', { token, signal })
}

export function goiNghiSu(cuocHopId, token, duongDan = '', tuyChon = {}) {
  return goi(`/api/cuoc-hop/${cuocHopId}/nghi-su${duongDan}`, { token, ...tuyChon })
}
