import { useEffect, useState } from 'react'
import { layTaiLieuKeHoach, taiLenTaiLieuKeHoach } from '../../api/taiLieuKeHoachApi.js'

export function useTaiLieuKeHoach({ cuocHopId, token, phienDongBo, choPhepThaoTac }) {
  const [danhSach, setDanhSach] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [dangTaiLen, setDangTaiLen] = useState(false)
  const [tepDaChon, setTepDaChon] = useState(null)
  const [loiDanhSach, setLoiDanhSach] = useState('')
  const [loiTaiLen, setLoiTaiLen] = useState('')
  useEffect(() => {
    const controller = new AbortController()

    async function taiDanhSach() {
      try {
        const duLieu = await layTaiLieuKeHoach(cuocHopId, token, controller.signal)
        if (controller.signal.aborted) return

        setDanhSach(duLieu)
        setLoiDanhSach('')
      } catch (loi) {
        if (!controller.signal.aborted) setLoiDanhSach(loi.message)
      }
    }

    taiDanhSach()
    return () => controller.abort()
  }, [cuocHopId, token, lanTai, phienDongBo])

  async function xuLyTaiLen(event) {
    event.preventDefault()
    if (dangTaiLen || !choPhepThaoTac) return

    const form = event.currentTarget
    const file = new FormData(form).get('file')

    if (!file?.name) {
      setLoiTaiLen('Vui lòng chọn tài liệu.')
      return
    }

    setDangTaiLen(true)
    setLoiTaiLen('')

    try {
      await taiLenTaiLieuKeHoach(cuocHopId, file, token)
      form.reset()
      setTepDaChon(null)
      setLanTai((lanHienTai) => lanHienTai + 1)
    } catch (loi) {
      setLoiTaiLen(loi.message)
    } finally {
      setDangTaiLen(false)
    }
  }
  return { xuLyTaiLen, danhSach, dangTaiLen, tepDaChon, setTepDaChon, loiDanhSach, loiTaiLen }
}
