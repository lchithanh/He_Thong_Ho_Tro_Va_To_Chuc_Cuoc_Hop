import { useState } from 'react'
import { guiLaiEmailLoiMoi, moiLaiThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { tenNguoiNhanGiayMoi, themTepVaoThuMoi, thongTinGiayMoi } from '../thu-ky/taoGiayMoi.js'

export function useGuiLaiLoiMoi({
  thongTinCuocHop,
  nguoiGuiLai,
  choPhepMoi,
  coLichDaXacNhan,
  setLoiMoi,
  setThongBao,
  cuocHopId,
  token,
  setLanTai,
  setNguoiGuiLai,
}) {
  const [loaiMoiLai, setLoaiMoiLai] = useState('NAM_THONG_TIN')
  const [dangGuiLai, setDangGuiLai] = useState(null)
  function giayMoiCho(nguoiNhan) {
    return thongTinGiayMoi(thongTinCuocHop, nguoiNhan.map(tenNguoiNhanGiayMoi).join('; '))
  }

  async function guiLaiLoiMoi(event) {
    event.preventDefault()
    if (dangGuiLai !== null || !nguoiGuiLai || !choPhepMoi || !coLichDaXacNhan) return
    const nguoi = nguoiGuiLai
    const duLieu = new FormData(event.currentTarget)
    setDangGuiLai(nguoi.nguoiDungId)
    setLoiMoi('')
    setThongBao('')
    try {
      const email = await themTepVaoThuMoi({}, duLieu, giayMoiCho([nguoi]))
      const laMoiLai = ['DA_HUY', 'TU_CHOI'].includes(nguoi.trangThaiMoi)
      if (laMoiLai) {
        await moiLaiThanhVienCuocHop(
          cuocHopId,
          nguoi.nguoiDungId,
          email,
          loaiMoiLai,
          nguoi.phienBanLoiMoi,
          token,
        )
        setThongBao(`Đã mời lại ${nguoi.hoTen}. Người này cần phản hồi lời mời mới.`)
        setLanTai((lan) => lan + 1)
      } else {
        await guiLaiEmailLoiMoi(cuocHopId, nguoi.nguoiDungId, email, token)
        setThongBao(`Đã yêu cầu gửi lại email lời mời cho ${nguoi.hoTen}.`)
      }
      setNguoiGuiLai(null)
    } catch (loi) {
      setLoiMoi(loi.message)
    } finally {
      setDangGuiLai(null)
    }
  }
  return { giayMoiCho, guiLaiLoiMoi, loaiMoiLai, setLoaiMoiLai, dangGuiLai }
}
