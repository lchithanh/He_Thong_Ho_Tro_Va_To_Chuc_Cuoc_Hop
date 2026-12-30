import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { useState } from 'react'
import { capNhatBienBan, taoBienBanCuocHop } from '../../api/bienBanApi.js'
import { docNoiDungDocx, soSanhNoiDungVanBan, taiXuongDocx } from '../../utils/docxBienBan.js'

export function useNhapXuatWord({
  bienBan,
  dangLuu,
  dangTrinh,
  setNutDangLuu,
  bienBanId,
  token,
  cuocHopId,
  setBienBan,
  setBanNhapXemTruoc,
  setDangSua,
  setLanLuu,
  tieuDeCuocHop,
}) {
  const [docxDoiChieu, setDocxDoiChieu] = useState(null)
  const [dangDocx, setDangDocx] = useState(false)
  const [loiDocx, setLoiDocx] = useState('')
  async function docxDuocChon(event) {
    const input = event.currentTarget
    const form = input.form
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    setDangDocx(true)
    setLoiDocx('')
    try {
      let noiDung = await docNoiDungDocx(file)
      const tieuDeHienTai = form?.elements.namedItem('tieuDe')?.value?.trim()
      const dongDau = noiDung.split('\n', 1)[0]?.trim()
      if (tieuDeHienTai && dongDau === tieuDeHienTai) {
        noiDung = noiDung.slice(noiDung.indexOf('\n') + 1).trimStart()
      }
      const hienTai =
        form?.elements.namedItem('noiDungChinhThuc')?.value ?? bienBan?.noiDungChinhThuc ?? ''
      setDocxDoiChieu({
        tenFile: file.name,
        noiDung,
        thayDoi: soSanhNoiDungVanBan(hienTai, noiDung),
      })
    } catch (loi) {
      setLoiDocx(loi.message)
      setDocxDoiChieu(null)
    } finally {
      setDangDocx(false)
    }
  }

  async function xacNhanNhapDocx() {
    if (!docxDoiChieu || dangLuu || dangTrinh) return
    const form = document.querySelector('form[data-vb-muc="noi-dung"]')
    if (!form) return
    const tieuDe = form.elements.namedItem('tieuDe')?.value?.trim()
    const noiDungGoc = form.elements.namedItem('noiDungGoc')?.value?.trim() || null
    if (!tieuDe) {
      setLoiDocx('Vui lòng nhập tiêu đề biên bản trước khi cập nhật DOCX.')
      return
    }
    setNutDangLuu('docx')
    setLoiDocx('')
    try {
      const payload = {
        tieuDe,
        noiDungGoc,
        noiDungChinhThuc: docxDoiChieu.noiDung,
        ghiChuThayDoi: 'Thư ký xác nhận nhập DOCX: ' + docxDoiChieu.tenFile,
      }
      const saved = bienBanId
        ? await capNhatBienBan(bienBanId, payload, token)
        : await taoBienBanCuocHop(cuocHopId, payload, token)
      setBienBan(saved)
      setBanNhapXemTruoc(null)
      setDangSua(false)
      setDocxDoiChieu(null)
      setLanLuu((n) => n + 1)
      baoKetQua('Đã xác nhận đối chiếu và lưu DOCX thành phiên bản biên bản mới.')
    } catch (loi) {
      setLoiDocx(loi.message)
    } finally {
      setNutDangLuu(null)
    }
  }

  async function xuatDocxDangSoan() {
    const form = document.querySelector('form[data-vb-muc="noi-dung"]')
    const tieuDe = form?.elements.namedItem('tieuDe')?.value || bienBan?.tieuDe || tieuDeCuocHop
    const noiDung =
      form?.elements.namedItem('noiDungChinhThuc')?.value || bienBan?.noiDungChinhThuc || ''
    if (!noiDung.trim()) {
      setLoiDocx('Chưa có nội dung để xuất DOCX.')
      return
    }
    try {
      await taiXuongDocx(tieuDe, noiDung, 'Bien-ban-' + cuocHopId, token)
      setLoiDocx('')
    } catch (loi) {
      setLoiDocx('Không thể xuất DOCX: ' + loi.message)
    }
  }
  return {
    docxDuocChon,
    xacNhanNhapDocx,
    xuatDocxDangSoan,
    docxDoiChieu,
    setDocxDoiChieu,
    dangDocx,
    loiDocx,
  }
}
