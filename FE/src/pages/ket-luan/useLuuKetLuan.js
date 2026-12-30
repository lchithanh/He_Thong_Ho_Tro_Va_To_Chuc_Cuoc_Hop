import { xoaNhap } from '../van-ban/nhapVanBan.js'
import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { useState } from 'react'
import {
  doiChieuKetLuan,
  capNhatKetLuanNhap,
  trinhDuyetKetLuan,
  taoKetLuanNhap,
} from '../../api/ketLuanCuocHopApi.js'

export function useLuuKetLuan({
  dangLuu,
  coTepChuaLuu,
  setLoiLuu,
  setNutDangLuu,
  ketLuan,
  banGoc,
  cuocHopId,
  token,
  nhanBanGoc,
  setKetLuan,

  setLanTai,
}) {
  const [lanDoiChieu, setLanDoiChieu] = useState(0)
  async function xuLyLuu(event) {
    event.preventDefault()
    if (dangLuu) return

    const form = new FormData(event.currentTarget)
    const tieuDe = form.get('tieuDe').trim()
    const noiDung = form.get('noiDung').trim()
    const ghiChuTrinh = form.get('ghiChuTrinh')?.trim() || null
    const thaoTac = event.nativeEvent.submitter?.value
    if (coTepChuaLuu) return

    setLoiLuu('')

    if (!tieuDe) {
      setLoiLuu('Vui lòng nhập tiêu đề kết luận.')
      return
    }

    setNutDangLuu(thaoTac === 'trinh' ? 'trinh' : 'luu')

    try {
      const duLieu = {
        tieuDe,
        noiDung: noiDung || null,
        ...(ketLuan?.ketLuanId
          ? {
              kiemTraBanGoc: true,
              tieuDeGoc: banGoc.current?.tieuDe ?? null,
              noiDungGoc: banGoc.current?.noiDung ?? null,
            }
          : {}),
      }
      const ketLuanMoi = ketLuan?.ketLuanId
        ? await capNhatKetLuanNhap(cuocHopId, duLieu, token)
        : await taoKetLuanNhap(cuocHopId, duLieu, token)
      xoaNhap('ket-luan', cuocHopId)
      nhanBanGoc(ketLuanMoi)
      setKetLuan(ketLuanMoi)

      setLanDoiChieu((lan) => lan + 1)

      if (thaoTac === 'trinh') {
        const baoCao = await doiChieuKetLuan(cuocHopId, token, ketLuanMoi.noiDung ?? noiDung)
        if (!baoCao.duocTrinh) {
          const maLoi = baoCao.cacMuc.filter((m) => m.chan).map((m) => m.ma)
          baoKetQua('Đã lưu nháp. Kiểm tra đối chiếu trước khi trình.', false)
          setLoiLuu(
            'Đã lưu nháp. Chưa thể trình. ' +
              (maLoi.length
                ? 'Kiểm tra lại kết quả ' + maLoi.join(', ')
                : 'Cần biên bản đã duyệt và còn hiệu lực.'),
          )
          return
        }
        const ketQuaTrinh = await trinhDuyetKetLuan(cuocHopId, ghiChuTrinh, token, ketLuanMoi)
        setKetLuan((hienTai) => ({
          ...hienTai,
          trangThai: ketQuaTrinh.trangThai,
          yeuCauPheDuyetId: ketQuaTrinh.yeuCauPheDuyetId,
          capPheDuyet: 'CHU_TRI',
        }))
        baoKetQua(ketQuaTrinh.message)
        setLanTai((lan) => lan + 1)
      } else {
        baoKetQua('Đã lưu kết luận.')
      }
    } catch (loi) {
      baoKetQua('Chưa hoàn tất thao tác. Kiểm tra lại trạng thái văn bản.', false)
      setLoiLuu(loi.message)
    } finally {
      setNutDangLuu(null)
    }
  }
  return { xuLyLuu, lanDoiChieu }
}
