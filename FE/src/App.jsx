import { xoaNhapVanBanKhiThoat } from './pages/van-ban/nhapVanBan.js'
import TrangDangNhap from './pages/dang-nhap/TrangDangNhap.jsx'
import { xoaNhapKhiThoat } from './features/ghi-chu/nhapSoTay.js'
import { useEffect, useState } from 'react'
import { dangNhap, layThongTinNguoiDung } from './api/authApi.js'
import KhongGianLamViec from './layouts/KhongGianLamViec.jsx'
import KhongGianQuanTri from './layouts/KhongGianQuanTri.jsx'

const KHOA_PHIEN = 'phienDangNhap'

const THONG_BAO_LOI = {
  400: 'Vui lòng nhập tài khoản và mật khẩu.',
  401: 'Tài khoản hoặc mật khẩu không chính xác.',
  403: 'Tài khoản chưa được cấp quyền hoặc đã ngừng hoạt động.',
}

function docPhienDangNhap() {
  try {
    const phien = JSON.parse(sessionStorage.getItem(KHOA_PHIEN))
    return phien?.token ? phien : null
  } catch {
    return null
  }
}

export default function App() {
  const [dangGui, setDangGui] = useState(false)
  const [loi, setLoi] = useState('')
  const [nguoiDung, setNguoiDung] = useState(docPhienDangNhap)

  const token = nguoiDung?.token

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    async function kiemTraPhien() {
      try {
        const thongTin = await layThongTinNguoiDung(token, controller.signal)
        if (controller.signal.aborted) return

        const phien = { ...thongTin, token }
        sessionStorage.setItem(KHOA_PHIEN, JSON.stringify(phien))
        setNguoiDung(phien)
      } catch (loiKiemTra) {
        if (controller.signal.aborted) return

        if ([401, 403].includes(loiKiemTra.status)) {
          xoaNhapKhiThoat()
          xoaNhapVanBanKhiThoat()
          sessionStorage.removeItem(KHOA_PHIEN)
          setNguoiDung(null)
          setLoi('Phiên không còn hợp lệ. Vui lòng đăng nhập lại.')
        } else {
          setLoi('Chưa kiểm tra được phiên. Hãy tải lại trang để thử lại.')
        }
      }
    }

    kiemTraPhien()
    return () => controller.abort()
  }, [token])

  async function xuLyDangNhap(event) {
    event.preventDefault()
    if (dangGui) return

    const form = new FormData(event.currentTarget)
    const taiKhoan = form.get('taiKhoan').trim()
    const matKhau = form.get('matKhau')

    setLoi('')

    if (!taiKhoan || !matKhau.trim()) {
      setLoi(THONG_BAO_LOI[400])
      return
    }

    setDangGui(true)

    try {
      const ketQua = await dangNhap(taiKhoan, matKhau)

      if (!ketQua?.token) {
        setLoi('Backend chưa trả về mã đăng nhập.')
        return
      }

      const phien = {
        token: ketQua.token,
        nguoiDungId: ketQua.nguoiDungId,
        hoTen: ketQua.hoTen,
        maVaiTro: ketQua.maVaiTro,
      }

      sessionStorage.setItem(KHOA_PHIEN, JSON.stringify(phien))
      setNguoiDung(phien)
    } catch (loiDangNhap) {
      setLoi(
        loiDangNhap.status
          ? THONG_BAO_LOI[loiDangNhap.status] || 'Đăng nhập thất bại.'
          : 'Không đọc được phản hồi. Kiểm tra Spring Boot và địa chỉ API.',
      )
    } finally {
      setDangGui(false)
    }
  }

  function dangXuat() {
    xoaNhapKhiThoat()
    xoaNhapVanBanKhiThoat()
    sessionStorage.removeItem(KHOA_PHIEN)
    setNguoiDung(null)
    setLoi('')
  }
  if (nguoiDung) {
    const KhongGian = nguoiDung.maVaiTro === 'ADMIN' ? KhongGianQuanTri : KhongGianLamViec
    return <KhongGian nguoiDung={nguoiDung} loi={loi} onDangXuat={dangXuat} />
  }

  return <TrangDangNhap loi={loi} dangGui={dangGui} xuLyDangNhap={xuLyDangNhap} />
}
