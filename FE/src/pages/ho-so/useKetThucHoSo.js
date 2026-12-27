import { docNhap, khoaNhap } from '../../features/ghi-chu/nhapSoTay.js'
import { useEffect, useRef, useState } from 'react'
import { layDieuKienKetThuc, ketThucCuocHop } from '../../api/dieuHanhApi.js'

export function useKetThucHoSo({
  chiTiet,
  cuocHopId,
  token,
  phienDongBo,
  setChiTiet,
  nguoiDung,
  onDaTiepNhan,
  setTabHienTai,
}) {
  const [dangKetThuc, setDangKetThuc] = useState(false)
  const [loiKetThuc, setLoiKetThuc] = useState('')
  const [moKiemTraKetThuc, setMoKiemTraKetThuc] = useState(false)
  const [baoCaoKetThuc, setBaoCaoKetThuc] = useState(null)
  const [lanKiemTraKetThuc, setLanKiemTraKetThuc] = useState(0)
  const khoaKetThuc = useRef(false)
  useEffect(() => {
    if (!moKiemTraKetThuc || chiTiet?.trangThai !== 'DANG_DIEN_RA') return
    const c = new AbortController()
    setBaoCaoKetThuc(null)
    setLoiKetThuc('')
    layDieuKienKetThuc(cuocHopId, token, c.signal)
      .then((bc) => {
        if (!c.signal.aborted) setBaoCaoKetThuc(bc)
      })
      .catch((e) => {
        if (!c.signal.aborted) setLoiKetThuc(e.message)
      })
    return () => c.abort()
  }, [moKiemTraKetThuc, chiTiet?.trangThai, cuocHopId, token, phienDongBo, lanKiemTraKetThuc])
  // Chặn gửi lặp và giữ bản nháp ghi chú trên thiết bị trước khi đóng cuộc họp.
  async function xuLyKetThuc() {
    if (khoaKetThuc.current || chiTiet?.trangThai !== 'DANG_DIEN_RA' || !baoCaoKetThuc?.duocKetThuc)
      return
    if (docNhap(khoaNhap(nguoiDung?.nguoiDungId, cuocHopId))) return
    khoaKetThuc.current = true
    setDangKetThuc(true)
    setLoiKetThuc('')
    try {
      const ketQua = await ketThucCuocHop(cuocHopId, token)
      const thayDoi = { trangThai: ketQua.trangThai, buocXuLyHienTai: ketQua.buocXuLyHienTai }
      setChiTiet((hienTai) => ({ ...hienTai, ...thayDoi }))
      setMoKiemTraKetThuc(false)
      onDaTiepNhan?.(cuocHopId, thayDoi)
      setTabHienTai('bien-ban')
    } catch (loi) {
      setLoiKetThuc(loi.message)
      setBaoCaoKetThuc(null)
    } finally {
      khoaKetThuc.current = false
      setDangKetThuc(false)
    }
  }

  return {
    xuLyKetThuc,
    dangKetThuc,

    loiKetThuc,

    moKiemTraKetThuc,
    setMoKiemTraKetThuc,
    baoCaoKetThuc,

    setLanKiemTraKetThuc,
  }
}
