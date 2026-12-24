// Route hash tách biệt với API và quyền nghiệp vụ. Hỗ trợ link cũ gửi qua thông báo/email.
export const MUC_PHONG_HOP = [
  'noi-dung',
  'ghi-chu',
  'diem-danh',
  'bieu-quyet',
  'bau-chon',
  'nghi-quyet',
  'tai-lieu',
  'luu-tru',
]
export const TAB_HO_SO = [
  'thong-tin',
  'ke-hoach',
  'loi-moi',
  'diem-danh',
  'bieu-quyet',
  'bau-chon',
  'nghi-quyet',
  'bien-ban',
  'ket-luan',
  'lich-su',
]
const ma = (x) =>
  /^[1-9]\d{0,9}$/.test(String(x ?? '')) && Number(x) <= 2147483647 ? Number(x) : null
const slug = (x) => (/^[a-z][a-z0-9-]{0,63}$/.test(String(x ?? '')) ? String(x) : null)
const tab = (x, ds) => (ds.includes(x) ? x : null)
export function docUrl(hash = '') {
  const raw = String(hash).replace(/^#/, '')
  if (!raw || raw === '/') return { loai: 'goc', muc: 'tong-quan' }
  const cu = !raw.startsWith('/')
  const [path, query = ''] = raw.replace(/^\//, '').split('?')
  const [nhom, id, muc, ...du] = path.split('/')
  const q = new URLSearchParams(query)
  const tu = slug(q.get('tu')) || 'tong-quan'
  if (du.length) return { loai: 'loi' }
  if (nhom === 'cuoc-hop' && ma(id) && (!muc || MUC_PHONG_HOP.includes(muc))) {
    return {
      loai: 'phong',
      id: ma(id),
      tab: cu && muc === 'tai-lieu' ? 'luu-tru' : muc || null,
      tu,
      hoSoTab: tab(q.get('hoSo'), TAB_HO_SO),
      chiXem: q.get('xem') === '1',
    }
  }
  if (nhom === 'ho-so' && ma(id) && (!muc || TAB_HO_SO.includes(muc))) {
    return { loai: 'ho-so', id: ma(id), tab: muc || 'thong-tin', tu, chiXem: q.get('xem') === '1' }
  }
  if (nhom === 'lam-viec' && slug(id) && !muc) {
    return {
      loai: 'lam-viec',
      muc: id,
      tab: slug(q.get('tab')),
      viec: q.get('viec') === '1',
      dich: ma(q.get('cuocHop')),
      thongBao: ma(q.get('thongBao')),
      nhatKy: q.get('nhatKy') === '1',
      daHuy: q.get('daHuy') === '1',
      lapLich: ma(q.get('lapLich')),
      tu,
    }
  }
  if (nhom === 'quan-tri' && slug(id) && !muc) return { loai: 'quan-tri', muc: id }
  return { loai: 'loi' }
}
export function taoUrl(r) {
  const q = new URLSearchParams()
  const gan = (k, v) => {
    if (v != null && v !== false && v !== '') q.set(k, String(v === true ? 1 : v))
  }
  let path = '/lam-viec/tong-quan'
  if (r.loai === 'phong' && ma(r.id)) {
    path = '/cuoc-hop/' + ma(r.id) + (tab(r.tab, MUC_PHONG_HOP) ? '/' + r.tab : '')
    gan('hoSo', tab(r.hoSoTab, TAB_HO_SO))
    gan('xem', r.chiXem)
  } else if (r.loai === 'ho-so' && ma(r.id)) {
    path = '/ho-so/' + ma(r.id) + '/' + (tab(r.tab, TAB_HO_SO) || 'thong-tin')
    gan('xem', r.chiXem)
  } else if (r.loai === 'quan-tri') {
    path = '/quan-tri/' + (slug(r.muc) || 'tong-quan')
  } else if (r.loai === 'lam-viec') {
    path = '/lam-viec/' + (slug(r.muc) || 'tong-quan')
    gan('tab', slug(r.tab))
    gan('viec', r.viec)
    gan('cuocHop', ma(r.dich))
    gan('thongBao', ma(r.thongBao))
    gan('nhatKy', r.nhatKy)
    gan('daHuy', r.daHuy)
    gan('lapLich', ma(r.lapLich))
  }
  if (r.tu && r.tu !== 'tong-quan') gan('tu', slug(r.tu))
  return '#' + path + (q.size ? '?' + q.toString() : '')
}
