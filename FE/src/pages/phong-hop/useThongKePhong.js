import { useTyLeHop } from '../tham-du/useTyLeHop.js'
import { danhSachDiemDanh, tongHopDiemDanh } from '../tham-du/dieuHanh.js'
import { useEffect, useState } from 'react'
import { layThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'

export function useThongKePhong({
  dangHop,
  laNguoiDieuHanh,
  chiXemHoSo,
  cuocHopId,
  token,
  phienDongBo,
  lanTai,
}) {
  const [thongKePhong, setThongKePhong] = useState(null)
  const [loiThanhVien, setLoiThanhVien] = useState('')
  const theoDoi = dangHop && laNguoiDieuHanh && !chiXemHoSo
  const tyLe = useTyLeHop(cuocHopId, token, theoDoi, phienDongBo, lanTai)
  const danhSachGoc = thongKePhong?.cuocHopId === cuocHopId ? thongKePhong.danhSach : null
  const ketQuaDiemDanh = danhSachGoc && danhSachDiemDanh(tyLe, danhSachGoc)
  const thongKe =
    laNguoiDieuHanh && ketQuaDiemDanh
      ? { ...tongHopDiemDanh(ketQuaDiemDanh.hienHanh), danhSach: ketQuaDiemDanh.hienHanh }
      : null

  useEffect(() => {
    if (!laNguoiDieuHanh || chiXemHoSo) return undefined
    let controller
    function tai() {
      controller?.abort()
      const req = new AbortController()
      controller = req
      layThanhVienCuocHop(cuocHopId, token, req.signal)
        .then((danhSach) => {
          if (!req.signal.aborted) {
            setThongKePhong({ cuocHopId, danhSach })
            setLoiThanhVien('')
          }
        })
        .catch((loi) => {
          if (!req.signal.aborted) {
            setThongKePhong(null)
            setLoiThanhVien(loi.message)
          }
        })
    }
    tai()
    const timer = setInterval(tai, 15000)
    return () => {
      controller?.abort()
      clearInterval(timer)
    }
  }, [cuocHopId, token, laNguoiDieuHanh, phienDongBo, lanTai, chiXemHoSo])
  return { theoDoi, tyLe, danhSachGoc, thongKe, loiThanhVien }
}
