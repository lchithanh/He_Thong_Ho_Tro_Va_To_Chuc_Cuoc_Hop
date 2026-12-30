import { taoThamSoTrang, layTrangHoSo } from '../../api/danhSachHoSoApi.js'
import { useTaiTrangHoSo } from '../../services/useTaiTrangHoSo.js'
import { viecCuaToi } from './tienDoHoSo.js'

function taoDong(hop) {
  const co = (loai) => hop.vanBan.some((vb) => vb.loai === loai && vb.trangThai === 'DA_PHAT_HANH')
  return {
    ...hop,
    viec: hop.dieuHanh ? viecCuaToi({ chuTri: hop.laChuTri, vanBan: hop.vanBan }) : [],
    coBienBan: co('bien-ban'),
    coKetLuan: co('ket-luan'),
  }
}

export function useDanhSachHoSo(token, { trang, tuKhoa, boLoc, khoangNgay, id }) {
  const goc = '/api/cuoc-hop/ho-so-sau-hop'
  const thamSo = taoThamSoTrang({ trang, tuKhoa, loc: boLoc, khoangNgay })
  const duongDan = id ? goc + '/' + id : goc + '?' + thamSo
  const kq = useTaiTrangHoSo(token, duongDan, layTrangHoSo)
  if (!kq) return null
  if (!kq.data) return { loi: kq.loi, danhSach: [], tongSo: 0, trang: 0, coTrang: 10 }
  if (id) return { danhSach: [taoDong(kq.data)], loi: '' }
  return { ...kq.data, danhSach: kq.data.danhSach.map(taoDong), loi: '' }
}
