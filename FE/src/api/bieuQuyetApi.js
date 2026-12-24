import apiClient from './apiClient.js'

export async function taoBieuQuyet(cuocHopId, duLieu, token) {
  const { data } = await apiClient.post(`/api/cuoc-hop/${cuocHopId}/bieu-quyet`, duLieu, {
    token,
    thongBaoLoi: (status) => `Không tạo được biểu quyết (HTTP ${status}).`,
  })
  return data
}

export async function capNhatBieuQuyet(cuocHopId, bieuQuyetId, duLieu, token) {
  await apiClient.put(`/api/cuoc-hop/${cuocHopId}/bieu-quyet/${bieuQuyetId}`, duLieu, {
    token,
    thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
  })
}

export async function xoaBieuQuyet(cuocHopId, bieuQuyetId, token) {
  await apiClient.delete(`/api/cuoc-hop/${cuocHopId}/bieu-quyet/${bieuQuyetId}`, {
    token,
    thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
  })
}

export async function layDanhSachBieuQuyetCuaChuTri(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/bieu-quyet`, {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
  })
  return data
}

export async function moBieuQuyet(cuocHopId, bieuQuyetId, token) {
  await apiClient.post(`/api/cuoc-hop/${cuocHopId}/bieu-quyet/${bieuQuyetId}/mo`, undefined, {
    token,
    thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
  })
}

export async function layChiTietBieuQuyet(cuocHopId, bieuQuyetId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/bieu-quyet/${bieuQuyetId}`, {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
  })
  return data
}

export async function guiPhieuBieuQuyet(cuocHopId, bieuQuyetId, luaChonId, token, lyDoKhongDongY) {
  await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/bieu-quyet/${bieuQuyetId}/phieu`,
    { luaChonId, lyDoKhongDongY },
    {
      token,
      thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
    },
  )
}

export async function dongBieuQuyet(cuocHopId, bieuQuyetId, token) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/bieu-quyet/${bieuQuyetId}/dong`,
    undefined,
    {
      token,
      thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
    },
  )
  return data
}

export async function layKetQuaBieuQuyet(cuocHopId, bieuQuyetId, token, signal) {
  const { data } = await apiClient.get(
    `/api/cuoc-hop/${cuocHopId}/bieu-quyet/${bieuQuyetId}/ket-qua`,
    {
      token,
      signal,
      thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
    },
  )
  return data
}

export async function layDanhSachBieuQuyetThamDu(token, signal, cuocHopId) {
  const boLoc = cuocHopId == null ? '' : '?' + new URLSearchParams({ cuocHopId })
  const { data } = await apiClient.get('/api/cuoc-hop/bieu-quyet/cua-toi' + boLoc, {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
  })
  return data
}

export async function layDanhSachBieuQuyetDaDongCuaToi(token, signal, cuocHopId) {
  const boLoc = cuocHopId == null ? '' : '?' + new URLSearchParams({ cuocHopId })
  const { data } = await apiClient.get('/api/cuoc-hop/bieu-quyet/ket-qua-cua-toi' + boLoc, {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi biểu quyết (HTTP ${status}).`,
  })
  return data
}

export async function layLichSuBieuQuyetLai(id, token, signal) {
  return (
    await apiClient.get(`/api/cuoc-hop/${id}/bieu-quyet/lich-su-bieu-quyet-lai`, {
      token,
      signal,
      thongBaoLoi: 'Không tải được lịch sử biểu quyết lại.',
    })
  ).data
}
export async function taoBieuQuyetLai(id, phien, duLieu, token) {
  return (
    await apiClient.post(`/api/cuoc-hop/${id}/bieu-quyet/${phien}/bieu-quyet-lai`, duLieu, {
      token,
      thongBaoLoi: 'Không tạo được lần biểu quyết lại.',
    })
  ).data
}
