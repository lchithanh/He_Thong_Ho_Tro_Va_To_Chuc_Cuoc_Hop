import { moiPhanPhoi } from '../services/moiPhanPhoi.js'
// Các request cho kết luận cuộc họp, tài liệu và đối chiếu sau họp.
import apiClient from './apiClient.js'

// Lấy kết luận hiện tại của cuộc họp.
export async function layKetLuanTheoCuocHop(cuocHopId, token, signal) {
  const response = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/ket-luan`, {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
    validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
  })

  if (response.status === 404) return null

  return response.data
}

// Tạo bản nháp kết luận.
export async function taoKetLuanNhap(cuocHopId, duLieu, token) {
  const { data } = await apiClient.post(`/api/cuoc-hop/${cuocHopId}/ket-luan`, duLieu, {
    token,
    thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
  })
  return data
}

export async function capNhatKetLuanNhap(cuocHopId, duLieu, token) {
  const { data } = await apiClient.put(`/api/cuoc-hop/${cuocHopId}/ket-luan`, duLieu, {
    token,
    thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
  })
  return data
}

// Trình kết luận để duyệt hoặc phát hành.
export async function trinhDuyetKetLuan(cuocHopId, ghiChuTrinh, token, banGoc) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/ket-luan/trinh-duyet`,
    {
      ghiChuTrinh,
      ...(banGoc
        ? { kiemTraBanGoc: true, tieuDeGoc: banGoc.tieuDe, noiDungGoc: banGoc.noiDung }
        : {}),
    },
    {
      token,
      thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
    },
  )
  return data
}

export async function layTaiLieuKetLuan(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/ket-luan/tai-lieu`, {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
  })
  return data
}

export async function taiLenTaiLieuKetLuan(cuocHopId, file, token) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await apiClient.post(`/api/cuoc-hop/${cuocHopId}/ket-luan/tai-lieu`, formData, {
    token,
    thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
  })
  return data
}

export async function layTepKetLuan({ cuocHopId }, taiLieuId, token, signal) {
  const response = await apiClient.get(
    `/api/cuoc-hop/${cuocHopId}/ket-luan/tai-lieu/${taiLieuId}/tai-xuong`,
    {
      token,
      signal,
      thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
      responseType: 'blob',
    },
  )

  return response.data
}

export async function taiXuongTaiLieuKetLuan(cuocHopId, taiLieu, token) {
  const tep = await layTepKetLuan({ cuocHopId }, taiLieu.taiLieuId, token)
  const url = URL.createObjectURL(tep)
  const link = document.createElement('a')
  link.href = url
  link.download = taiLieu.tenFileGoc || `tai-lieu-ket-luan-${taiLieu.taiLieuId}`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function layKetLuanChoToiPhatHanh(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/ket-luan/cho-toi-phat-hanh', {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
  })
  return data
}

// Phát hành kết luận, có thể gửi kèm tệp.
async function guiPhatHanh(cuocHopId, token, tep = null) {
  if (tep) {
    const body = new FormData()
    body.append('tep', tep)
    return (
      await apiClient.post(`/api/cuoc-hop/${cuocHopId}/van-ban/ket-luan/phat-hanh-voi-tep`, body, {
        token,
        thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
      })
    ).data
  }
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/ket-luan/phat-hanh`,
    undefined,
    {
      token,
      thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
    },
  )
  return data
}

export async function xuLyDuyetKetLuan(ketLuan, thaoTac, yKien, token) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${ketLuan.cuocHopId}/ket-luan/yeu-cau/${ketLuan.yeuCauPheDuyetId}/${thaoTac}`,
    { yKien },
    {
      token,
      thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
    },
  )
  return data
}

export async function layKetLuanDaPhatHanhCuaToi(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/ket-luan/da-phat-hanh-cua-toi', {
    token,
    signal,
    thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
  })
  return data
}

export async function doiChieuKetLuan(cuocHopId, token, noiDung, signal) {
  const { data } = await apiClient.request({
    url: `/api/cuoc-hop/${cuocHopId}/ket-luan/doi-chieu`,
    token,
    signal,
    ...(noiDung === undefined ? {} : { method: 'POST', data: { noiDung } }),
    thongBaoLoi: (status) => `Lỗi kết luận (HTTP ${status}).`,
  })
  return data
}

export async function phatHanhKetLuan(cuocHopId, token, tep = null) {
  const vanBan = await guiPhatHanh(cuocHopId, token, tep)
  moiPhanPhoi(cuocHopId, 'ket-luan', vanBan?.tieuDeCuocHop)
  return vanBan
}
