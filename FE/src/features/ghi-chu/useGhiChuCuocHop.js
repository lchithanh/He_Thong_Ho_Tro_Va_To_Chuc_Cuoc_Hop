import { useCallback, useEffect, useRef, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { layGhiChuCuocHop, luuGhiChuCuocHop, xoaGhiChuCuocHop } from '../../api/ghiChuCuocHopApi.js'

export function useGhiChuCuocHop(cuocHopId, token, kichHoat) {
  const phien = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [banXoa, setBanXoa] = useState(null)
  const [dangXuLy, setDangXuLy] = useState(false)
  const [lanTai, setLanTai] = useState(0)
  const khoa = useRef(false)
  const doc = useRef(null)

  useEffect(() => {
    if (!kichHoat || dangXuLy) return
    const controller = new AbortController()
    doc.current = controller
    layGhiChuCuocHop(cuocHopId, token, controller.signal)
      .then((ds) => {
        if (!controller.signal.aborted) {
          setDanhSach(ds)
          setLoiTai('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiTai(error.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, kichHoat, dangXuLy, phien, lanTai])

  async function thayDoi(thaoTac, thanhCong) {
    if (khoa.current || !kichHoat) return false
    khoa.current = true
    doc.current?.abort()
    setDangXuLy(true)
    setLoiLuu('')
    setThongBao('')
    try {
      setDanhSach(await thaoTac())
      setThongBao(thanhCong)
      return true
    } catch (error) {
      setLoiLuu(error.message)
      return false
    } finally {
      khoa.current = false
      setDangXuLy(false)
    }
  }

  function luu(id, duLieu) {
    return thayDoi(
      () => luuGhiChuCuocHop(cuocHopId, id, duLieu, token),
      id == null ? 'Đã lưu. Ghi tiếp…' : 'Đã lưu chỉnh sửa.',
    )
  }

  // Chưa gọi DELETE trong thời gian hoàn tác. Rời chức năng thì hủy yêu cầu đang chờ.
  useEffect(() => {
    if (!kichHoat || !banXoa || dangXuLy) return
    const timer = setTimeout(async () => {
      if (khoa.current) return // Lần lưu đang chạy sẽ khởi động lại bộ đếm.
      setBanXoa(null)
      await thayDoi(() => xoaGhiChuCuocHop(cuocHopId, banXoa, token), 'Đã xóa ghi chú.')
    }, 6000)
    return () => clearTimeout(timer)
    // thayDoi chỉ dùng các giá trị được liệt kê, tránh đặt lại bộ đếm khi render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [banXoa, kichHoat, dangXuLy, cuocHopId, token])

  function yeuCauXoa(muc) {
    if (khoa.current || banXoa || !kichHoat) return
    setLoiLuu('')
    setThongBao('')
    setBanXoa(muc)
  }

  const hoanTac = useCallback(() => setBanXoa(null), [])
  return {
    danhSach,
    loiTai,
    loiLuu,
    thongBao,
    banXoa: kichHoat ? banXoa : null,
    dangXuLy,
    luu,
    yeuCauXoa,
    hoanTac,
    taiLai: () => setLanTai((n) => n + 1),
  }
}
