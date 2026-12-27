import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { useEffect, useState } from 'react'
import { doiChieuBienBan, trinhDuyetBienBan } from '../../api/bienBanApi.js'

export function useTrinhDuyetBienBan({
  bienBanId,
  lanLuu,
  bienBan,
  cuocHopId,
  token,
  dangTrinh,
  dangLuu,
  coTheSua,
  coTepChuaLuu,
  setDangTrinh,
  setBienBan,
  setLanTai,
}) {
  const [loiTrinh, setLoiTrinh] = useState('')
  const [baoCaoDoiChieu, setBaoCaoDoiChieu] = useState(null)
  const [dangDoiChieu, setDangDoiChieu] = useState(false)
  const [yeuCauPheDuyetId, setYeuCauPheDuyetId] = useState(null)
  useEffect(() => {
    setBaoCaoDoiChieu(null)
  }, [bienBanId, lanLuu, bienBan?.noiDungChinhThuc, cuocHopId])

  async function kiemTraTruocTrinh() {
    setDangDoiChieu(true)
    setLoiTrinh('')
    try {
      setBaoCaoDoiChieu(await doiChieuBienBan(bienBanId, token))
    } catch (loi) {
      setBaoCaoDoiChieu(null)
      baoKetQua('Không thể đối chiếu biên bản.', false)
      setLoiTrinh(loi.message)
    } finally {
      setDangDoiChieu(false)
    }
  }

  async function xuLyTrinh(event) {
    event.preventDefault()
    if (dangTrinh || dangLuu || !coTheSua || coTepChuaLuu) return

    const form = new FormData(event.currentTarget)
    const ghiChuTrinh = form.get('ghiChuTrinh')?.trim() || null
    await trinhBanDaLuu(bienBanId, ghiChuTrinh)
  }

  async function trinhBanDaLuu(id, ghiChuTrinh) {
    setDangTrinh(true)
    setLoiTrinh('')

    try {
      const baoCao = await doiChieuBienBan(id, token)
      setBaoCaoDoiChieu(baoCao)
      if (!baoCao.duocTrinh) {
        baoKetQua('Chưa thể trình. Hãy kiểm tra kết quả đối chiếu.', false)
        setLoiTrinh('Hãy sửa các mục chưa khớp và lưu lại biên bản trước khi trình.')
        return
      }
      const ketQua = await trinhDuyetBienBan(id, ghiChuTrinh, token)

      setBienBan((hienTai) => ({
        ...hienTai,
        trangThai: ketQua.trangThai,
      }))
      baoKetQua('Đã trình biên bản. Đang chờ chủ trì duyệt.')
      setYeuCauPheDuyetId(ketQua.yeuCauPheDuyetId)
      setLanTai((lan) => lan + 1)
    } catch (loi) {
      baoKetQua('Chưa trình được biên bản.', false)
      setLoiTrinh(loi.message)
    } finally {
      setDangTrinh(false)
    }
  }
  return {
    kiemTraTruocTrinh,
    xuLyTrinh,
    trinhBanDaLuu,
    loiTrinh,
    baoCaoDoiChieu,
    dangDoiChieu,
    yeuCauPheDuyetId,
  }
}
