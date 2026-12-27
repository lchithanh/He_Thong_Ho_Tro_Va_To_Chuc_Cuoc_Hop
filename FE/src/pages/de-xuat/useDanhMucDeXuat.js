import { DS_RONG, mucNhanSu } from './nhanSuDeXuat.js'
import { useEffect, useState } from 'react'
import {
  layDanhSachDeXuat,
  layDanhMucDeXuat,
  layPhongBanChuTriCoTheChon,
  layThuKyCoTheDeXuat,
} from '../../api/deXuatApi.js'

export function useDanhMucDeXuat({ nguoiDung, phamVi, moForm, token, phienDongBo }) {
  const [danhSach, setDanhSach] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [loiTai, setLoiTai] = useState('')
  const [luaChonThuKy, setLuaChonThuKy] = useState(null)
  const [loiTaiThuKy, setLoiTaiThuKy] = useState('')
  const [danhMuc, setDanhMuc] = useState(null)
  const [loiDanhMuc, setLoiDanhMuc] = useState('')
  const [lanTaiDanhMuc, setLanTaiDanhMuc] = useState(0)
  const [locPhong, setLocPhong] = useState('')
  const [locVaiTro, setLocVaiTro] = useState('')
  const [batBuoc, setBatBuoc] = useState([])
  const [namThongTin, setNamThongTin] = useState([])
  const [locPhongThuKy, setLocPhongThuKy] = useState('')
  const [thuKyChon, setThuKyChon] = useState(null)
  const [phongHopChon, setPhongHopChon] = useState('')
  const [danhSachPhongBan, setDanhSachPhongBan] = useState(null)
  const [loiTaiPhongBan, setLoiTaiPhongBan] = useState('')
  const [lanTaiPhongBan, setLanTaiPhongBan] = useState(0)
  const lanhDao = nguoiDung.maVaiTro === 'LANH_DAO'
  const coThuKy = Boolean(nguoiDung.tenThuKyMacDinh)
  const noiBo = phamVi === 'NOI_BO'
  const chuaCoPhongBan = noiBo && (lanhDao ? !danhSachPhongBan?.length : !nguoiDung.phongBanId)
  const phongBanMacDinh = danhSachPhongBan?.find(
    (phong) => Number(phong.phongBanId) === Number(nguoiDung.phongBanId),
  )
  const phongBan = danhMuc?.phongBan ?? DS_RONG
  const cungPhongBan = (phongBanId) =>
    nguoiDung.phongBanId != null && String(phongBanId) === String(nguoiDung.phongBanId)
  const nhanPhongBan = (ten, phongBanId) =>
    cungPhongBan(phongBanId) ? `${ten} — Phòng ban của bạn` : ten
  const nhanSuTheoId = new Map()
  for (const nguoi of danhMuc?.nhanSu ?? DS_RONG) {
    if (!nhanSuTheoId.has(nguoi.nguoiDungId)) nhanSuTheoId.set(nguoi.nguoiDungId, mucNhanSu(nguoi))
  }
  const capCuaToi = nhanSuTheoId.get(nguoiDung.nguoiDungId)?.cap
  const thanhPhanTheoPhong = [
    ...[...nhanSuTheoId.values()].map((muc) =>
      cungPhongBan(muc.phongBanId)
        ? { ...muc, moTa: [muc.moTa, 'Phòng ban của bạn'].filter(Boolean).join(' · ') }
        : muc,
    ),
    ...phongBan.map((phong) => ({
      id: 'phong-' + phong.phongBanId,
      ten: phong.tenPhongBan,
      phongBanId: phong.phongBanId,
      cap: 'PHONG_BAN',
      moTa: cungPhongBan(phong.phongBanId) ? 'Phòng ban của bạn' : 'Phòng ban',
      giaTri: phong.tenPhongBan,
    })),
  ].filter((muc) => !locPhong || String(muc.phongBanId) === locPhong)
  const thanhPhan = thanhPhanTheoPhong.filter((muc) => !locVaiTro || muc.cap === locVaiTro)
  const dsThuKy = (luaChonThuKy ?? DS_RONG).map(mucNhanSu)
  const phongBanThuKy = [...new Set(dsThuKy.map((muc) => muc.tenPhongBan).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, 'vi'),
  )
  const phongHop = danhMuc?.phongHop ?? DS_RONG

  useEffect(() => {
    if (!moForm) return
    const controller = new AbortController()
    layDanhMucDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhMuc(duLieu)
        setLoiDanhMuc('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiDanhMuc(error.message)
      })
    return () => controller.abort()
  }, [token, moForm, lanTaiDanhMuc])

  useEffect(() => {
    const controller = new AbortController()
    layDanhSachDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu.filter((muc) => muc.nguoiDeXuatId === nguoiDung.nguoiDungId))
        setLoiTai('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiTai(error.message)
      })
    return () => controller.abort()
  }, [token, nguoiDung.nguoiDungId, lanTai, phienDongBo])

  useEffect(() => {
    if (!moForm) return
    const controller = new AbortController()
    layThuKyCoTheDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setLuaChonThuKy(duLieu)
          setLoiTaiThuKy('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiTaiThuKy(error.message)
      })
    return () => controller.abort()
  }, [token, moForm, phienDongBo])

  useEffect(() => {
    if (!lanhDao || !noiBo) return
    const controller = new AbortController()
    layPhongBanChuTriCoTheChon(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSachPhongBan(duLieu)
        setLoiTaiPhongBan('')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setDanhSachPhongBan(null)
        setLoiTaiPhongBan(error.message)
      })
    return () => controller.abort()
  }, [token, lanhDao, noiBo, lanTaiPhongBan])
  return {
    luaChonThuKy,
    loiTaiThuKy,
    danhMuc,
    loiDanhMuc,
    setLanTaiDanhMuc,
    locPhong,
    setLocPhong,
    locVaiTro,
    setLocVaiTro,
    batBuoc,
    setBatBuoc,
    namThongTin,
    setNamThongTin,
    locPhongThuKy,
    setLocPhongThuKy,
    thuKyChon,
    setThuKyChon,
    phongHopChon,
    setPhongHopChon,
    danhSachPhongBan,
    loiTaiPhongBan,
    setLoiTaiPhongBan,
    setLanTaiPhongBan,
    lanhDao,
    coThuKy,
    noiBo,
    chuaCoPhongBan,
    phongBanMacDinh,
    phongBan,
    nhanPhongBan,
    capCuaToi,
    thanhPhanTheoPhong,
    thanhPhan,
    dsThuKy,
    phongBanThuKy,
    phongHop,
    danhSach,
    setLanTai,
    loiTai,
  }
}
