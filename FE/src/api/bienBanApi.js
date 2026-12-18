import { docPhanHoiJson, goiApi } from './apiClient.js'

function docPhanHoiBienBan(response) {
  return docPhanHoiJson(response, `Lỗi biên bản (HTTP ${response.status}).`)
}

export async function layBienBanTheoCuocHop(cuocHopId, token, signal) {
  const response = await goiApi(`/api/bien-ban/cuoc-hop/${cuocHopId}`, {
    token,
    signal,
  })

  if (response.status === 204) return null
  // Backward compatibility with older servers; a missing meeting is still an error.
  if (response.status === 404) {
    const data = await response.clone().json().catch(() => null)
    if ((data?.detail || data?.message || '').includes('Cuộc họp chưa có biên bản')) return null
  }

  return docPhanHoiBienBan(response)
}

export async function taoBienBanCuocHop(cuocHopId, duLieu, token) {
  const response = await goiApi(`/api/bien-ban/cuoc-hop/${cuocHopId}`, {
    method: 'POST',
    token,
    duLieu,
  })

  return docPhanHoiBienBan(response)
}

export async function capNhatBienBan(bienBanId, duLieu, token) {
  const response = await goiApi(`/api/bien-ban/${bienBanId}`, {
    method: 'PUT',
    token,
    duLieu,
  })

  return docPhanHoiBienBan(response)
}

export async function layLichSuPhienBan(bienBanId, token, signal) {
  const response = await goiApi(`/api/bien-ban/${bienBanId}/phien-ban`, {
    token,
    signal,
  })

  return docPhanHoiBienBan(response)
}

export async function trinhDuyetBienBan(bienBanId, ghiChuTrinh, token) {
  const response = await goiApi(`/api/bien-ban/${bienBanId}/trinh-duyet`, {
    method: 'POST',
    token,
    duLieu: { ghiChuTrinh },
  })

  return docPhanHoiBienBan(response)
}

export async function layBienBanChoToiDuyet(token, signal) {
  const response = await goiApi('/api/bien-ban/cho-toi-duyet', {
    token,
    signal,
  })

  return docPhanHoiBienBan(response)
}

export async function xuLyDuyetBienBan(bienBan, thaoTac, yKien, token) {
  const response = await goiApi(`/api/bien-ban/${bienBan.bienBanId}/${thaoTac}`, {
    method: 'POST',
    token,
    duLieu: { yeuCauPheDuyetId: bienBan.yeuCauPheDuyetId, yKien },
  })

  return docPhanHoiBienBan(response)
}

export async function phatHanhBienBan(cuocHopId, token, tep = null) {
  if (tep) {
    const body = new FormData()
    body.append('tep', tep)
    return docPhanHoiBienBan(await goiApi(`/api/cuoc-hop/${cuocHopId}/van-ban/bien-ban/phat-hanh-voi-tep`, {method:'POST', token, body}))
  }
  const response = await goiApi(`/api/bien-ban/cuoc-hop/${cuocHopId}/phat-hanh`, {
    method: 'POST',
    token,
  })

  return docPhanHoiBienBan(response)
}

export async function layBienBanChoToiPhatHanh(token, signal) {
  return docPhanHoiBienBan(await goiApi('/api/bien-ban/cho-toi-phat-hanh', { token, signal }))
}

export async function layBienBanDaPhatHanhCuaToi(token, signal) {
  const response = await goiApi('/api/bien-ban/da-phat-hanh-cua-toi', { token, signal })
  return docPhanHoiBienBan(response)
}

export async function layTaiLieuBienBan(cuocHopId, token, signal) {
  return docPhanHoiBienBan(await goiApi(`/api/bien-ban/cuoc-hop/${cuocHopId}/tai-lieu`, { token, signal }))
}

export async function taiLenTaiLieuBienBan(cuocHopId, file, token) {
  const body = new FormData()
  body.append('file', file)
  return docPhanHoiBienBan(await goiApi(`/api/bien-ban/cuoc-hop/${cuocHopId}/tai-lieu`, {
    method: 'POST', body, token,
  }))
}

export async function layTepBienBan({ cuocHopId }, taiLieuId, token, signal) {
  const response = await goiApi(`/api/bien-ban/cuoc-hop/${cuocHopId}/tai-lieu/${taiLieuId}/tai-xuong`, { token, signal })
  if (!response.ok) return docPhanHoiBienBan(response)
  return response.blob()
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
  const response = await goiApi(`/api/bien-ban/cuoc-hop/${cuocHopId}/goi-y-ket-qua`, { token, signal })
  return docPhanHoiBienBan(response)
}

export async function doiChieuBienBan(bienBanId, token) {
  return docPhanHoiBienBan(await goiApi(`/api/bien-ban/${bienBanId}/doi-chieu-ket-qua`, { token }))
}
