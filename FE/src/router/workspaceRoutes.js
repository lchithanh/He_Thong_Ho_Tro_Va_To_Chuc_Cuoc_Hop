// URL is the source of truth. IDs and tab names are validated before requesting data.
export const HO_SO_TABS = ['thong-tin','ke-hoach','loi-moi','lich-su','diem-danh','bieu-quyet','bau-chon','nghi-quyet','bien-ban','ket-luan']
export const PHONG_HOP_TABS = ['noi-dung','ghi-chu','diem-danh','bieu-quyet','bau-chon','nghi-quyet','ke-hoach-tai-lieu','tai-lieu']
export const NHOM_HO_SO = ['nghiQuyet', 'chiaSe', 'bienBan', 'ketLuan']
const ID = /^[1-9]\d{0,9}$/
export const validId = value => ID.test(String(value ?? '')) && Number(value) <= 2147483647
const menuPath = id => '/' + id
function addQuery(path, params) {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value != null && value !== false && value !== ''))
  return path + (query.size ? '?' + query : '')
}
export function urlMenu(id, { tuViec = false, tab, dich, lapLich, nguon, duyet } = {}) {
  return addQuery(menuPath(id), { viec: tuViec ? '1' : null, tab, 'cuoc-hop': dich?.cuocHopId, 'thong-bao': dich?.id, 'nhat-ky': dich?.nhatKy ? '1' : null, 'nghi-quyet': dich?.nghiQuyet ? '1' : null, 'lap-lich': lapLich, nguon, duyet })
}
export function urlHoSo(id, tab = 'thong-tin', { chiXem = false, nguon } = {}) {
  return addQuery('/ho-so/' + id + '/' + (HO_SO_TABS.includes(tab) ? tab : 'thong-tin'), { xem: chiXem ? '1' : null, nguon: nguon === 'tong-quan' ? null : nguon })
}
export function urlPhongHop(id, tab, { chiXem = false, nguon, nhom } = {}) {
  return addQuery('/phong-hop/' + id + (PHONG_HOP_TABS.includes(tab) ? '/' + tab : ''), { xem: chiXem ? '1' : null, nguon: nguon === 'tong-quan' ? null : nguon, nhom: tab === 'tai-lieu' && NHOM_HO_SO.includes(nhom) ? nhom : null })
}
export function urlHoSoThamDu(id, tab, nguon) {
  const nhom = { 'bien-ban': 'bienBan', 'ket-luan': 'ketLuan', 'nghi-quyet': 'nghiQuyet' }[tab]
  return urlPhongHop(id, nhom ? 'tai-lieu' : 'ke-hoach-tai-lieu', { chiXem: true, nguon, nhom })
}
export function docRoute(pathname, search, hash, menus) {
  const allowed = new Set(['tong-quan', ...menus])
  const q = new URLSearchParams(search)
  const nguon = allowed.has(q.get('nguon')) ? q.get('nguon') : 'tong-quan'
  const legacy = /^#cuoc-hop\/([1-9]\d{0,9})(?:\/(tai-lieu|bau-chon))?$/.exec(hash)
  if (legacy && validId(legacy[1])) return { redirect: urlPhongHop(legacy[1], legacy[2], { chiXem: legacy[2] === 'tai-lieu', nguon: allowed.has(pathname.slice(1)) ? pathname.slice(1) : nguon }) }
  const parts = pathname.replace(/\/$/, '').split('/').slice(1)
  const [kind, id, tab] = parts
  if (!kind) return { redirect: '/tong-quan' }
  if (parts.length <= 3 && validId(id)) {
    if (kind === 'ho-so' && (!tab || HO_SO_TABS.includes(tab))) return { menu: nguon, hoSo: { id: Number(id), tab: tab || 'thong-tin', chiXem: q.get('xem') === '1' } }
    if (kind === 'phong-hop' && (!tab || PHONG_HOP_TABS.includes(tab))) return { menu: nguon, phongHop: { id: Number(id), tab, chiXem: q.get('xem') === '1', ...(tab === 'tai-lieu' && NHOM_HO_SO.includes(q.get('nhom')) ? { nhom: q.get('nhom') } : {}) } }
  }
  if (parts.length !== 1 || !allowed.has(kind)) return { invalid: true, menu: 'tong-quan' }
  const mucVanBan = q.get('tab')
  const tabs = kind === 'ho-so-cho-duyet' ? ['ke-hoach','bien-ban-duyet','ket-luan'] : kind === 'van-ban-cho-phat-hanh' ? ['bien-ban-phat-hanh','ket-luan'] : []
  const cuocHopId = q.get('cuoc-hop')
  return { menu: kind, duyet: kind === 'ho-so-cho-duyet' && validId(q.get('duyet')) ? Number(q.get('duyet')) : null, tuViec: q.get('viec') === '1', mucVanBan: tabs.includes(mucVanBan) ? mucVanBan : null,
    dich: ['loi-moi','phan-hoi-doi-lich'].includes(kind) && validId(cuocHopId) ? { id: q.get('thong-bao'), cuocHopId: Number(cuocHopId), nhatKy: q.get('nhat-ky') === '1', nghiQuyet: q.get('nghi-quyet') === '1' } : null,
    lapLich: kind === 'lich-hop' && validId(q.get('lap-lich')) ? { id: Number(q.get('lap-lich')), mucTruoc: nguon } : null }
}
