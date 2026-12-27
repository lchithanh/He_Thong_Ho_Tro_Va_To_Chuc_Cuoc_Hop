import { useState } from 'react'
import { kiemTraGioGui } from './mauDeXuat.js'
import { guiDeXuatCuocHop, layChiTietDeXuat } from '../../api/deXuatApi.js'

export function useGuiBanNhap({
  dangGui,
  setDangGui,
  setLoi,
  setThongBao,
  token,
  setBanNhapSua,
  xuLyDeXuat,
}) {
  const [banNhapGui, setBanNhapGui] = useState(null)
  async function moXacNhanGui(id) {
    if (dangGui) return
    setDangGui(true)
    setLoi('')
    setThongBao('')
    try {
      const chiTiet = await layChiTietDeXuat(id, token)
      if (chiTiet.trangThai !== 'NHAP') throw new Error('Đề xuất không còn ở trạng thái bản nháp.')
      if (!kiemTraGioGui(chiTiet.thongTinDeXuat?.khungGioDeXuat).hopLe) {
        setBanNhapSua(chiTiet)
        setLoi('Cập nhật tất cả khung giờ họp sang thời điểm trong tương lai trước khi gửi.')
        return
      }
      setBanNhapGui(chiTiet)
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangGui(false)
    }
  }

  function xacNhanGui(event) {
    event.preventDefault()
    const gio = kiemTraGioGui(banNhapGui.thongTinDeXuat?.khungGioDeXuat)
    if (!gio.hopLe) {
      setBanNhapSua(banNhapGui)
      setBanNhapGui(null)
      setLoi('Khung giờ đã qua. Vui lòng cập nhật thời gian.')
      return
    }
    const lyDo = String(new FormData(event.currentTarget).get('lyDoGuiMuon') ?? '').trim()
    if (gio.guiMuon && !lyDo) {
      setLoi('Nhập lý do gửi dưới 72 giờ.')
      return
    }
    xuLyDeXuat(async () => {
      const kq = await guiDeXuatCuocHop(banNhapGui.cuocHopId, token, lyDo || null)
      setBanNhapGui(null)
      return kq
    })
  }
  return { moXacNhanGui, xacNhanGui, banNhapGui, setBanNhapGui }
}
