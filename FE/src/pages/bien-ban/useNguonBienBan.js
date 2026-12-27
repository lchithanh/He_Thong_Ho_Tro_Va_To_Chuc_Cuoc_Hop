import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { useEffect, useState } from 'react'
import { layGoiYKetQuaBienBan } from '../../api/bienBanApi.js'
import { layGhiChuChoBienBan } from '../../api/ghiChuCuocHopApi.js'
import {
  daCoKetQua,
  chenMucNguonConThieu,
  chenKetQuaConThieu,
} from '../../utils/chenNguonVanBan.js'

export function useNguonBienBan({ cuocHopId, token, setLoiLuu, capNhatBanXemTruoc }) {
  const [dangNhapGhiChu, setDangNhapGhiChu] = useState(false)
  const [thongBaoGhiChu, setThongBaoGhiChu] = useState('')
  const [goiY, setGoiY] = useState(null)
  const [dangTaiGoiY, setDangTaiGoiY] = useState(false)
  const [loiGoiY, setLoiGoiY] = useState('')
  async function nhapGhiChu(event, chenGhiChuVaoChinhThuc = false) {
    const form = event.currentTarget.form
    setDangNhapGhiChu(true)
    setLoiLuu('')
    setThongBaoGhiChu('')
    try {
      const duLieu = await layGhiChuChoBienBan(cuocHopId, token)
      if (!form.isConnected) return
      let daChen = 0
      let daCo = 0
      const cacTruong = chenGhiChuVaoChinhThuc
        ? [['noiDungChinhThuc', 'noiDungGoc']]
        : [
            ['noiDungGoc', 'noiDungGoc'],
            ['noiDungChinhThuc', 'noiDungChinhThuc'],
          ]
      for (const [tenTruong, tenNguon] of cacTruong) {
        const truong = form.elements.namedItem(tenTruong)
        const kq = chenMucNguonConThieu(truong.value, duLieu[tenNguon])
        daChen += kq.daChen
        daCo += kq.daCo
        if (kq.daChen) {
          truong.value = kq.noiDung
          truong.dispatchEvent(new Event('input', { bubbles: true }))
        }
      }
      capNhatBanXemTruoc(form)
      setThongBaoGhiChu(
        daChen
          ? `Đã chèn ${daChen} mục nguồn; giữ nguyên ${daCo} mục đã có. Kiểm tra rồi lưu biên bản.`
          : 'Các mục nguồn đã có trong bản nháp. Không chèn trùng hoặc ghi đè nội dung đang soạn.',
      )
    } catch (loi) {
      baoKetQua('Chưa hoàn tất thao tác. Kiểm tra lại trạng thái văn bản.', false)
      setLoiLuu(loi.message)
    } finally {
      setDangNhapGhiChu(false)
    }
  }

  useEffect(() => {
    setGoiY(null)
    setLoiGoiY('')
  }, [cuocHopId, token])

  async function taiGoiY(event) {
    const form = event.currentTarget.form
    setDangTaiGoiY(true)
    setLoiGoiY('')
    try {
      const ds = await layGoiYKetQuaBienBan(cuocHopId, token)
      if (form.isConnected) setGoiY(ds)
    } catch (loi) {
      if (form.isConnected) setLoiGoiY(loi.message)
    } finally {
      setDangTaiGoiY(false)
    }
  }

  function chenGoiY(event, muc) {
    const form = event.currentTarget.form
    const truong = form.elements.namedItem('noiDungChinhThuc')
    const hienTai = truong.value.trimEnd()
    if (daCoKetQua(hienTai, muc.noiDung)) {
      setLoiGoiY('Kết quả này đã có trong bản nháp. Hãy chỉnh sửa trực tiếp nếu cần.')
      return
    }
    truong.value = [hienTai, muc.noiDung].filter(Boolean).join('\n\n')
    truong.dispatchEvent(new Event('input', { bubbles: true }))
    capNhatBanXemTruoc(form)
    setLoiGoiY('')
  }

  function chenTatCaKetQua(event) {
    const form = event.currentTarget.form
    const truong = form.elements.namedItem('noiDungChinhThuc')
    const kq = chenKetQuaConThieu(truong.value, goiY ?? [])
    if (kq.daChen) {
      truong.value = kq.noiDung
      truong.dispatchEvent(new Event('input', { bubbles: true }))
      capNhatBanXemTruoc(form)
    }
    setLoiGoiY(
      `Đã chèn ${kq.daChen} kết quả; ${kq.daCo} đã có; ${kq.batThuong} nguồn bất thường không tự chèn. Hãy đối chiếu trước khi trình.`,
    )
  }

  function xoaGoiY() {
    setThongBaoGhiChu('')
    setGoiY(null)
    setLoiGoiY('')
  }

  return {
    xoaGoiY,
    dangNhapGhiChu,
    thongBaoGhiChu,
    setThongBaoGhiChu,
    goiY,
    dangTaiGoiY,
    loiGoiY,
    nhapGhiChu,
    taiGoiY,
    chenGoiY,
    chenTatCaKetQua,
  }
}
