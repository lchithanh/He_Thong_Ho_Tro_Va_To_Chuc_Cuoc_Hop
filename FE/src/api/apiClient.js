import { thongBaoDaThayDoiDuLieu } from '../services/dongBoDuLieu.js'

let soYeuCau = 0

async function taiDuLieu(url, options) {
  const root = typeof document === 'undefined' ? null : document.documentElement
  if (++soYeuCau === 1) root?.setAttribute('data-em-loading', '')
  try {
    return await fetch(url, options)
  } finally {
    if (--soYeuCau === 0) root?.removeAttribute('data-em-loading')
  }
}

export async function goiApi(duongDan, { token, duLieu, headers, ...tuyChon } = {}) {
  const tieuDe = new Headers(headers)

  if (token) {
    tieuDe.set('Authorization', `Bearer ${token}`)
  }

  if (duLieu !== undefined) {
    tieuDe.set('Content-Type', 'application/json')
    tuyChon.body = JSON.stringify(duLieu)
  }

  const phanHoi = await taiDuLieu(duongDan, { ...tuyChon, headers: tieuDe })
  const phuongThuc = tuyChon.method?.toUpperCase()
  if (phanHoi.ok && token && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(phuongThuc)) {
    thongBaoDaThayDoiDuLieu()
  }

  return phanHoi
}

export async function docPhanHoiJson(response, thongBaoMacDinh) {
  const duLieu = await response.json().catch(() => null)

  if (!response.ok) {
    const loi = new Error(duLieu?.detail || duLieu?.message || thongBaoMacDinh)
    loi.status = response.status
    throw loi
  }

  return duLieu
}
