import apiClient from '../api/apiClient.js'

const URL_HOP_THU = '/api/hop-thu'

const NHOM = [
  ['tat-ca', 'Tất cả'],
  ['chua-doc', 'Chưa đọc'],
  ['cuoc-hop', 'Cuộc họp'],
  ['phe-duyet', 'Phê duyệt'],
  ['he-thong', 'Hệ thống'],
]

function nhomThongBao(muc) {
  if (/^(KE_HOACH|PHE_DUYET|BIEN_BAN|KET_LUAN)/.test(muc.loai)) return 'phe-duyet'
  return muc.cuocHopId != null || muc.nhomId != null ? 'cuoc-hop' : 'he-thong'
}

async function taiTrangHopThu(token, nhomId, trang, signal, coTrang = 50) {
  const query = new URLSearchParams({ trang, coTrang })
  if (nhomId != null) query.set('nhomId', nhomId)
  return (
    await apiClient.get(URL_HOP_THU + '?' + query, {
      token,
      signal,
      thongBaoLoi: 'Không tải được thông báo.',
    })
  ).data
}

export { URL_HOP_THU, NHOM, nhomThongBao, taiTrangHopThu }
