import { xoaNhapKhiThoat } from './features/ghi-chu/nhapSoTay.js'
import { useEffect, useState } from 'react'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check.mjs'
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
    sessionStorage.removeItem(KHOA_PHIEN)
    setNguoiDung(null)
    setLoi('')
  }
  if (nguoiDung) {
    const KhongGian = nguoiDung.maVaiTro === 'ADMIN' ? KhongGianQuanTri : KhongGianLamViec
    return (
      <KhongGian
        nguoiDung={nguoiDung}
        loi={loi}
        onDangXuat={dangXuat}
      />
    )
  }

  return (
    <main className="min-h-[var(--chieu-cao-khong-gian)] bg-[#eef3f8] p-4 sm:p-6 lg:grid lg:place-items-center">
      <div className="mx-auto grid min-h-[min(720px,calc(100vh-3rem))] w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.12)] lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden overflow-hidden bg-[#123d74] p-10 text-white lg:flex lg:flex-col lg:justify-between lg:gap-16 xl:p-14">
          <div className="absolute -right-24 -top-24 size-96 rounded-full border border-white/10" />
          <div className="absolute -bottom-44 -left-28 size-[30rem] rounded-full border border-white/10" />
          <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(37,99,235,0.12),transparent_55%,rgba(15,118,110,0.12))]" />
          <div className="relative z-10 flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-xl bg-white text-[#123d74] shadow-sm">
              <CalendarDays size={25} />
            </span>
            <span>
              <span className="block text-lg font-bold tracking-[0.08em]">eMeeting</span>
              <span className="mt-1 block text-xs text-blue-100">Hệ thống quản lý cuộc họp</span>
            </span>
          </div>

          <div className="relative z-10 max-w-md">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Không gian làm việc chung</p>
            <h1 className="text-4xl font-bold leading-[1.15] tracking-tight">Điều phối cuộc họp hành chính</h1>
            <p className="mt-5 max-w-sm text-base leading-7 text-blue-100">Quy trình đề xuất, tổ chức, tham dự, biểu quyết và phát hành văn bản được thống nhất trong một hệ thống.</p>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="grid size-11 place-items-center rounded-2xl bg-blue-900 text-white">
                <CalendarDays size={22} />
              </span>
              <span>
                <span className="block text-sm font-bold tracking-wide text-slate-900">eMeeting</span>
                <span className="mt-0.5 block text-xs text-slate-500">Điều phối cuộc họp</span>
              </span>
            </div>

            <div className="mb-7">
              <span className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-800">
                <ShieldCheck size={24} />
              </span>
              <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">Đăng nhập</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Sử dụng tài khoản được cấp để vào không gian làm việc của bạn.</p>
            </div>

            {loi && (
              <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                {loi}
              </p>
            )}

            <a href="/khach" className="mb-4 block rounded-xl border border-emerald-700 py-3 text-center font-semibold text-emerald-800">Đăng nhập dành cho khách mời</a>
            <form onSubmit={xuLyDangNhap} className="space-y-5">
              <label className="block text-sm font-semibold text-slate-800">
                Tên đăng nhập hoặc email
                <input
                  name="taiKhoan"
                  autoComplete="username"
                  required
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                  placeholder="Nhập tài khoản"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-800">
                Mật khẩu
                <input
                  name="matKhau"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                  placeholder="Nhập mật khẩu"
                />
              </label>

              <button
                type="submit"
                disabled={dangGui}
                className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {dangGui ? 'Đang đăng nhập…' : 'Đăng nhập'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}
