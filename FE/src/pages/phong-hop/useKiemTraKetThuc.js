import { useEffect, useState } from 'react'
import { layDieuKienKetThuc } from '../../api/dieuHanhApi.js'

export function useKiemTraKetThuc({
  laNguoiDieuHanh,
  dangHop,
  cuocHopId,
  token,
  phienDongBo,
  lanTai,
  phienDangMo,
  setPhienDangMo,
  mucHienTai,
}) {
  const [baoCaoKetThuc, setBaoCaoKetThuc] = useState(null)
  const [loiTaiPhien, setLoiTaiPhien] = useState('')
  const [xacNhanKetThuc, setXacNhanKetThuc] = useState(false)
  const [lanKiemTra, setLanKiemTra] = useState(0)
  useEffect(() => {
    if (!xacNhanKetThuc || !laNguoiDieuHanh || !dangHop) return undefined
    const controller = new AbortController()
    setBaoCaoKetThuc(null)
    setLoiTaiPhien('')
    layDieuKienKetThuc(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setBaoCaoKetThuc(duLieu)
          setLoiTaiPhien('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoiTaiPhien(error.message)
          setBaoCaoKetThuc(null)
        }
      })
    return () => controller.abort()
  }, [xacNhanKetThuc, laNguoiDieuHanh, dangHop, cuocHopId, token, phienDongBo, lanTai, lanKiemTra])

  useEffect(() => {
    if (!phienDangMo) return undefined
    let frame = null
    let frame2 = null
    const timPhien = () =>
      document.querySelector(`[data-muc-phong]:not([hidden]) [id="${phienDangMo}"]`)
    const duaDenPhien = () => {
      if (frame !== null || frame2 !== null || !timPhien()) return
      // Cho bộ lọc và phân trang hoàn tất render trước khi cuộn đến phiên.
      frame = requestAnimationFrame(() => {
        frame = null
        frame2 = requestAnimationFrame(() => {
          frame2 = null
          const el = timPhien()
          if (!el) return
          theoDoi.disconnect()
          el.scrollIntoView({ block: 'start' })
          el.focus({ preventScroll: true })
          setPhienDangMo(null)
        })
      })
    }
    const theoDoi = new MutationObserver(duaDenPhien)
    const khung = document.getElementById('noi-dung-muc-phong-hop')
    if (khung)
      theoDoi.observe(khung, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden'],
      })
    duaDenPhien()
    return () => {
      theoDoi.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
      if (frame2 !== null) cancelAnimationFrame(frame2)
    }
  }, [phienDangMo, mucHienTai.id, setPhienDangMo])
  return {
    baoCaoKetThuc,
    setBaoCaoKetThuc,
    loiTaiPhien,
    setLoiTaiPhien,
    xacNhanKetThuc,
    setXacNhanKetThuc,
    setLanKiemTra,
  }
}
