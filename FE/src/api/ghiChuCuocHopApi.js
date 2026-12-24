import apiClient from './apiClient.js'

async function goiGhiChu(cuocHopId, duongDan, tuyChon) {
  const { data } = await apiClient.request({
    url: `/api/cuoc-hop/${cuocHopId}/ghi-chu${duongDan}`,
    ...tuyChon,
    thongBaoLoi: (status) => `Lỗi ghi chú cuộc họp (HTTP ${status}).`,
  })
  return data
}

export function layGhiChuCuocHop(cuocHopId, token, signal) {
  return goiGhiChu(cuocHopId, '', { token, signal })
}

export function luuGhiChuCuocHop(cuocHopId, ghiChuId, duLieu, token) {
  return ghiChuId == null
    ? goiGhiChu(cuocHopId, '', { method: 'POST', data: duLieu, token })
    : goiGhiChu(cuocHopId, `/${ghiChuId}`, { method: 'PUT', data: duLieu, token })
}

export function xoaGhiChuCuocHop(cuocHopId, ghiChu, token) {
  return goiGhiChu(cuocHopId, `/${ghiChu.ghiChuId}?phienBan=${ghiChu.phienBan}`, {
    method: 'DELETE',
    token,
  })
}

export function layGhiChuChoBienBan(cuocHopId, token) {
  return goiGhiChu(cuocHopId, '/ban-nhap-bien-ban', { token })
}
