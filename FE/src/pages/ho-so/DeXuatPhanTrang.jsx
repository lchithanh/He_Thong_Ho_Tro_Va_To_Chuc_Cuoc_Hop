import { useEffect, useState } from 'react'
import DanhSachHoSo from './DanhSachHoSo.jsx'
import ChiTietDeXuat from './TrangChiTietHoSo.jsx'
import { taoThamSoTrang, layTrangHoSo } from '../../api/danhSachHoSoApi.js'
import { useTaiTrangHoSo } from '../../services/useTaiTrangHoSo.js'

export default function DeXuatPhanTrang({ token, nguoiDung, onMoHoSo, onLapLich, onMoPhongHop }) {
  const khoa = 'de-xuat-duoc-giao-' + nguoiDung?.nguoiDungId
  const [loc, setLoc] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(khoa)) || {} } catch { return {} }
  })
  const [id, setId] = useState(null)
  const { tuKhoa = '', phamVi = '', trangThai = '', khoangNgay = {}, trang = 0 } = loc
  const thamSo = taoThamSoTrang({ trang, tuKhoa, phamVi, trangThai, khoangNgay })
  const kq = useTaiTrangHoSo(id ? null : token, '/api/cuoc-hop/de-xuat/trang?' + thamSo, layTrangHoSo)
  useEffect(() => {
    try { sessionStorage.setItem(khoa, JSON.stringify(loc)) } catch { /* Không lưu khi bị chặn */ }
  }, [loc, khoa])

  const doi = (muc) => setLoc((cu) => ({ ...cu, trang: 0, ...muc }))
  const boLoc = {
    tuKhoa, phamVi, trangThai, khoangNgay,
    setTuKhoa: (v) => doi({ tuKhoa: v }),
    setPhamVi: (v) => doi({ phamVi: v }),
    setTrangThai: (v) => doi({ trangThai: v }),
    setKhoangNgay: (v) => doi({ khoangNgay: v }),
    xoaBoLoc: () => setLoc({}),
  }
  if (id) return <ChiTietDeXuat cuocHopId={id} token={token} nguoiDung={nguoiDung}
    onLapLich={onLapLich} onMoPhongHop={onMoPhongHop} tabBanDau="thong-tin" onQuayLai={() => setId(null)} />
  // Vẫn hiển thị bộ lọc trong lúc chờ tải trang.
  const phanTrang = kq?.data ?? { tongSo: 0, tongToanBo: 0, trang, coTrang: 10 }
  return <DanhSachHoSo danhSach={kq?.data?.danhSach ?? null} loi={kq?.loi ?? ''}
    boLoc={boLoc} phanTrang={phanTrang} onDoiTrang={(v) => doi({ trang: v })}
    onMoHoSo={(v) => onMoHoSo ? onMoHoSo(v) : setId(v)} />
}
