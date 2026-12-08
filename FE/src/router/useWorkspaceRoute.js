import { useLocation, useNavigate } from 'react-router-dom'
import { docRoute, urlMenu, urlHoSo, urlPhongHop, validId } from './workspaceRoutes.js'

export function useWorkspaceRoute(cacMuc) {
  const location = useLocation()
  const navigate = useNavigate()
  const route = docRoute(location.pathname, location.search, location.hash, cacMuc.map(m => m.id))
  const mucDangChon = route.menu || 'tong-quan'
  function chonMuc(id, tuViec = false, mucVanBan = null, dich = null) {
    if (id !== 'tong-quan' && !cacMuc.some(m => m.id === id)) return
    navigate(urlMenu(id, { tuViec: tuViec === true, tab: mucVanBan, dich }))
  }
  function setHoSoDangXem(hop, replace = false) {
    if (!hop) { navigate(urlMenu(mucDangChon)); return }
    if (!validId(hop.id)) return
    navigate(urlHoSo(hop.id, hop.tab, { chiXem: hop.chiXem, nguon: mucDangChon }), { replace })
  }
  function moPhongHop(value) {
    const [id, tab] = String(value).split('/')
    if (!validId(id)) return
    navigate(urlPhongHop(id, tab, { chiXem: tab === 'tai-lieu', nguon: mucDangChon }))
    window.scrollTo(0, 0)
  }
  function moLich(id) {
    if (validId(id)) navigate(urlMenu('lich-hop', { lapLich: id, nguon: mucDangChon }))
  }
  function quayLaiHoSo() {
    if (route.lapLich) navigate(urlHoSo(route.lapLich.id, 'ke-hoach', { nguon: route.lapLich.mucTruoc }))
  }
  function chonTabPhong(tab, nhom) {
    if (route.phongHop) navigate(urlPhongHop(route.phongHop.id, tab, { chiXem: route.phongHop.chiXem, nguon: mucDangChon, nhom }))
  }
  return { route, navigate, mucDangChon, chonMuc, setHoSoDangXem, moPhongHop, moLich, quayLaiHoSo, chonTabPhong }
}
