import { docPhanHoiJson, goiApi } from '../core/apiClient.js'

function docPhanHoiLichHop(response) {
  return docPhanHoiJson(response, 'Không xử lý được lịch họp.')
}

export async function layDanhSachLichHop(token, signal) {
  const response = await goiApi('/api/lich-hop', { token, signal })
  return docPhanHoiLichHop(response)
}

export async function layLichTheoCuocHop(cuocHopId, token, signal) {
  const response = await goiApi(`/api/lich-hop/cuoc-hop/${cuocHopId}`, {
    token,
    signal,
  })

  return docPhanHoiLichHop(response)
}

export async function taoLichHop(duLieu, token) {
  const response = await goiApi('/api/lich-hop', {
    method: 'POST',
    token,
    duLieu,
  })

  return docPhanHoiLichHop(response)
}

export async function capNhatLichHop(lichHopId, duLieu, token) {
  const response = await goiApi(`/api/lich-hop/${lichHopId}`, { method: 'PUT', token, duLieu })
  return docPhanHoiLichHop(response)
}

export async function xacNhanLichHop(lichHopId, token) {
  const response = await goiApi(`/api/lich-hop/${lichHopId}/xac-nhan`, {
    method: 'PUT',
    token,
  })

  return docPhanHoiLichHop(response)
}

export async function huyLichHop(lichHopId, lyDoHuy, token) {
  const query = new URLSearchParams({ lyDoHuy })
  const response = await goiApi(`/api/lich-hop/${lichHopId}/huy?${query}`, {
    method: 'PUT',
    token,
  })
  return docPhanHoiLichHop(response)
}

export async function layPhongHopDeXuat(cuocHopId, token, khoangGio, signal) {
  const truyVan = khoangGio ? '?' + new URLSearchParams(khoangGio) : ''
  const response = await goiApi(`/api/lich-hop/cuoc-hop/${cuocHopId}/phong-hop${truyVan}`, {
    token,
    signal,
  })

  return docPhanHoiLichHop(response)
}

export async function layChiTietLichCalendar(lichHopId, token, signal) {
  const response = await goiApi(`/api/lich-hop/${lichHopId}/chi-tiet-calendar`, {
    token,
    signal,
  })

  return docPhanHoiLichHop(response)
}

export async function xuLyLichKhongDuyet(lichHopId, thaoTac, lyDoTuChoi, token) {
  const response = await goiApi(`/api/lich-hop/${lichHopId}/${thaoTac}`, {
    method: 'PUT',
    token,
    duLieu: { lyDoTuChoi },
  })

  return docPhanHoiLichHop(response)
}

export async function layLichBanPhong(cuocHopId, token, ngay, signal) {
  const query = new URLSearchParams({ ngay })
  const response = await goiApi(`/api/lich-hop/cuoc-hop/${cuocHopId}/lich-ban-phong?${query}`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được lịch sử dụng phòng.')
}
