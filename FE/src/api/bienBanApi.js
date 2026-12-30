import { moiPhanPhoi } from '../services/moiPhanPhoi.js'
// Các request liên quan đến biên bản, phê duyệt, phát hành và tệp biên bản.
import apiClient from './apiClient.js'

// Lấy biên bản hiện tại của một cuộc họp.
export async function layBienBanTheoCuocHop(cuocHopId, token, signal) {
  try {
    const response = await apiClient.get(`/api/bien-ban/cuoc-hop/${cuocHopId}`, {
      token,
      signal,
      thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
    })
    return response.data
  } catch (error) {
    const data = error.response?.data
    if (
      error.status === 404 &&
      (data?.detail || data?.message || '').includes('Cuộc họp chưa có biên bản')
    )
      return null
    throw error
  }
}

// Tạo bản biên bản đầu tiên cho cuộc họp.
export async function taoBienBanCuocHop(cuocHopId, duLieu, token) {
  const { data } = await apiClient.post(`/api/bien-ban/cuoc-hop/${cuocHopId}`, duLieu, {
    token,
    thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
  })
  return data
}

// Lưu nội dung biên bản đang soạn.
export async function capNhatBienBan(bienBanId, duLieu, token) {
  const { data } = await apiClient.put(`/api/bien-ban/${bienBanId}`, duLieu, {
    token,
    thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
  })
  return data
}

export async function layLichSuPhienBan(bienBanId, token, signal) {
  const { data } = await apiClient.get(`/api/bien-ban/${bienBanId}/phien-ban`, {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
  })
  return data
}

// Trình biên bản vào quy trình phê duyệt.
export async function trinhDuyetBienBan(bienBanId, ghiChuTrinh, token) {
  const { data } = await apiClient.post(
    `/api/bien-ban/${bienBanId}/trinh-duyet`,
    { ghiChuTrinh },
    {
      token,
      thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
    },
  )
  return data
}

export async function layBienBanChoToiDuyet(token, signal) {
  const { data } = await apiClient.get('/api/bien-ban/cho-toi-duyet', {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
  })
  return data
}

export async function xuLyDuyetBienBan(bienBan, thaoTac, yKien, token) {
  const { data } = await apiClient.post(
    `/api/bien-ban/${bienBan.bienBanId}/${thaoTac}`,
    { yeuCauPheDuyetId: bienBan.yeuCauPheDuyetId, yKien },
    {
      token,
      thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
    },
  )
  return data
}

// Phát hành biên bản, có thể kèm tệp chính thức.
async function guiPhatHanh(cuocHopId, token, tep = null) {
  if (tep) {
    const body = new FormData()
    body.append('tep', tep)
    return (
      await apiClient.post(`/api/cuoc-hop/${cuocHopId}/van-ban/bien-ban/phat-hanh-voi-tep`, body, {
        token,
        thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
      })
    ).data
  }
  const { data } = await apiClient.post(
    `/api/bien-ban/cuoc-hop/${cuocHopId}/phat-hanh`,
    undefined,
    {
      token,
      thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
    },
  )
  return data
}

export async function layBienBanChoToiPhatHanh(token, signal) {
  return (
    await apiClient.get('/api/bien-ban/cho-toi-phat-hanh', {
      token,
      signal,
      thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
    })
  ).data
}

export async function layBienBanDaPhatHanhCuaToi(token, signal) {
  const { data } = await apiClient.get('/api/bien-ban/da-phat-hanh-cua-toi', {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
  })
  return data
}

export async function layTaiLieuBienBan(cuocHopId, token, signal) {
  return (
    await apiClient.get(`/api/bien-ban/cuoc-hop/${cuocHopId}/tai-lieu`, {
      token,
      signal,
      thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
    })
  ).data
}

export async function taiLenTaiLieuBienBan(cuocHopId, file, token) {
  const body = new FormData()
  body.append('file', file)
  return (
    await apiClient.post(`/api/bien-ban/cuoc-hop/${cuocHopId}/tai-lieu`, body, {
      token,
      thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
    })
  ).data
}

export async function layTepBienBan({ cuocHopId }, taiLieuId, token, signal) {
  const response = await apiClient.get(
    `/api/bien-ban/cuoc-hop/${cuocHopId}/tai-lieu/${taiLieuId}/tai-xuong`,
    {
      token,
      signal,
      thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
      responseType: 'blob',
    },
  )

  return response.data
}

export async function taiXuongTaiLieuBienBan(cuocHopId, taiLieu, token) {
  const tep = await layTepBienBan({ cuocHopId }, taiLieu.taiLieuId, token)
  const url = URL.createObjectURL(tep)
  const lienKet = document.createElement('a')
  lienKet.href = url
  lienKet.download = taiLieu.tenFileGoc || 'tai-lieu-bien-ban'
  document.body.append(lienKet)
  lienKet.click()
  lienKet.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function layGoiYKetQuaBienBan(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/bien-ban/cuoc-hop/${cuocHopId}/goi-y-ket-qua`, {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
  })
  return data
}

export async function doiChieuBienBan(bienBanId, token) {
  return (
    await apiClient.get(`/api/bien-ban/${bienBanId}/doi-chieu-ket-qua`, {
      token,
      thongBaoLoi: (status) => `Lỗi biên bản (HTTP ${status}).`,
    })
  ).data
}

export async function phatHanhBienBan(cuocHopId, token, tep = null) {
  const vanBan = await guiPhatHanh(cuocHopId, token, tep)
  moiPhanPhoi(cuocHopId, 'bien-ban', vanBan?.tieuDeCuocHop)
  return vanBan
}
