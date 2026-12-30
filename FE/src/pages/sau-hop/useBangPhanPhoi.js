import { useEffect, useState } from 'react'
import { layNguoiNhan, capNhatPhanPhoi } from '../../api/phanPhoiHoSoApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { capNhatKhiMayChuBaoThayDoi } from '../../services/dongBoDuLieu.js'
import { tenBan } from './quanLyPhanPhoi.js'

export function useBangPhanPhoi(id, token) {
  const phien = useDongBoDuLieu()
  const [lan, setLan] = useState(0)
  const [mau, setMau] = useState(null)
  const [dangGui, setDangGui] = useState(false)
  const [loiTai, setLoiTai] = useState('')
  const [loi, setLoi] = useState('')
  const [tin, setTin] = useState('')

  function taiLai() {
    setLan((cu) => cu + 1)
  }

  useEffect(() => {
    if (dangGui) return
    const c = new AbortController()
    layNguoiNhan(id, token, c.signal).then((data) => {
      if (c.signal.aborted) return
      setMau(data)
      setLoiTai('')
    }).catch((e) => {
      if (c.signal.aborted) return
      setLoiTai(e.message)
      setMau(null)
    })
    return () => c.abort()
  }, [id, token, phien, lan, dangGui])

  async function xuLy(cacLenh, cauHoi) {
    if (dangGui || !cacLenh.length || !window.confirm(cauHoi)) return
    setDangGui(true)
    setLoi('')
    setTin('')
    const xong = []
    try {
      for (const lenh of cacLenh) {
        const kq = await capNhatPhanPhoi(id, token, mau, lenh)
        const ten = tenBan(mau, lenh.vanBan[0])
        if (lenh.thuHoi) xong.push('Đã thu hồi ' + ten + ' của ' + lenh.nguoiNhan.length + ' người.')
        else if (kq.guiLoi.length || !kq.soEmail) setLoi('Không gửi được email. Hãy kiểm tra địa chỉ và cấu hình thư.')
        else xong.push('Đã gửi lại liên kết ' + ten + '.')
      }
    } catch (e) {
      setLoi(e.message)
    } finally {
      setTin(xong.join(' '))
      setDangGui(false)
      taiLai()
      capNhatKhiMayChuBaoThayDoi()
    }
    return true
  }

  return { mau, dangGui, loiTai, loi, tin, taiLai, xuLy }
}
