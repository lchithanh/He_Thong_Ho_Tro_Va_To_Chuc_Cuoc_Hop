import HopThongBao from '../components/HopThongBao.jsx'
import { useState } from 'react'
import Search from 'lucide-react/dist/esm/icons/search.mjs'
import { khopTuKhoa } from '../components/giaoDienPhongHop.js'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'
import LayoutDashboard from 'lucide-react/dist/esm/icons/layout-dashboard.mjs'
import LogOut from 'lucide-react/dist/esm/icons/log-out.mjs'
import Menu from 'lucide-react/dist/esm/icons/menu.mjs'
import X from 'lucide-react/dist/esm/icons/x.mjs'

const NHOM_DIEU_HUONG = [
  { ten: 'Tổng quan và lịch', ids: ['tong-quan', 'lich-hop', 'nhom-lien-phong', 'xep-phong-nhom'] },
  { ten: 'Đề xuất và phê duyệt', ids: ['de-xuat-cua-toi', 'de-xuat', 'ho-so-ra-soat', 'ho-so-chuyen-cap', 'ho-so-cho-duyet', 'phan-hoi-ke-hoach'] },
  { ten: 'Tổ chức và tham dự', ids: ['cuoc-hop-duoc-giao', 'loi-moi', 'phan-hoi-doi-lich'] },
  { ten: 'Biểu quyết và văn bản', ids: ['bau-chon', 'tao-bieu-quyet', 'tham-gia-bieu-quyet', 'van-ban-cho-phat-hanh', 'ho-so-sau-hop', 'van-ban-da-phat-hanh'] },
  { ten: 'Quản trị', ids: ['phong-ban', 'thiet-bi', 'phan-cong-thu-ky'] },
]

const MUC_TONG_QUAN = { id: 'tong-quan', ten: 'Tổng quan', BieuTuong: LayoutDashboard }

export default function BoCucChung({
  nguoiDung,
  onDangXuat,
  dieuHuong = [],
  mucDangChon,
  onChonMuc,
  onMoThongBao,
  children,
}) {
  const vaiTro = nguoiDung.truongPhong && nguoiDung.maVaiTro === 'CAN_BO'
    ? 'Trưởng phòng'
    : nguoiDung.tenVaiTro || nguoiDung.maVaiTro
  const chuCaiDau = nguoiDung.hoTen?.trim()?.split(/\s+/).at(-1)?.[0] || 'U'
  const cacMuc = [MUC_TONG_QUAN, ...dieuHuong]
  const tenMucDangChon = cacMuc.find(({ id }) => id === mucDangChon)?.ten || 'Tổng quan'
  const [moDieuHuong, setMoDieuHuong] = useState(false)
  const [thuGon, setThuGon] = useState(() => matchMedia('(max-width: 1439px)').matches)
  const [tuKhoa, setTuKhoa] = useState('')
  function denMuc(id) {
    setMoDieuHuong(false)
    setTuKhoa('')
    onChonMuc(id)
  }
  const [ngayHienTai] = useState(() => new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }))

  const nhomMenu = NHOM_DIEU_HUONG.map(({ ten, ids }) => ({
    ten,
    muc: ids.map((id) => cacMuc.find((muc) => muc.id === id)).filter(Boolean),
  })).filter(({ muc }) => muc.length > 0)
  const mucKhac = cacMuc.filter(({ id }) => !NHOM_DIEU_HUONG.some(({ ids }) => ids.includes(id)))
  if (mucKhac.length > 0) nhomMenu.push({ ten: 'Khác', muc: mucKhac })

  return (
    <div className={`em-shell ${thuGon ? 'em-shell-collapsed' : ''}`}>
      <header className="em-header">
        <div className="em-brand">
          <button type="button" className="em-header-action" aria-label={moDieuHuong ? 'Đóng điều hướng' : 'Mở điều hướng'}
            aria-controls="dieu-huong-chinh" aria-expanded={moDieuHuong} onClick={() => setMoDieuHuong(!moDieuHuong)}>
            {moDieuHuong ? <X size={19} /> : <Menu size={19} />}
          </button>
          <span className="em-mark"><CalendarDays size={22} aria-hidden="true" /></span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-blue-200">eMeeting</span>
            <span className="block truncate font-bold">Điều hành cuộc họp</span>
          </span>
        </div>
        <div className="em-search">
          <form onSubmit={(event) => {
            event.preventDefault()
            const ketQua = cacMuc.find(({ ten }) => khopTuKhoa(ten, tuKhoa))
            if (tuKhoa.trim() && ketQua) denMuc(ketQua.id)
          }}>
            <Search size={16} aria-hidden="true" />
            <input type="search" aria-label="Tìm chức năng" placeholder="Tìm chức năng…" value={tuKhoa}
              onChange={(event) => setTuKhoa(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Escape') setTuKhoa('') }} />
          </form>
          {tuKhoa.trim() && <div className="em-search-results">
            {cacMuc.filter(({ ten }) => khopTuKhoa(ten, tuKhoa)).map(({ id, ten }) =>
              <button type="button" key={id} onClick={() => denMuc(id)}>{ten}</button>
            )}
            {!cacMuc.some(({ ten }) => khopTuKhoa(ten, tuKhoa)) && <p>Không tìm thấy chức năng.</p>}
          </div>}
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <HopThongBao token={nguoiDung.token} onMoLienQuan={onMoThongBao} />
          <span className="em-avatar" aria-hidden="true">{chuCaiDau.toLocaleUpperCase('vi')}</span>
          <div className="hidden min-w-0 sm:block">
            <p className="max-w-40 truncate text-sm font-semibold">{nguoiDung.hoTen}</p>
            <p className="text-xs text-blue-200">{vaiTro}</p>
          </div>
          <button type="button" className="em-header-action" aria-label="Đăng xuất" title="Đăng xuất"
            onClick={onDangXuat}><LogOut size={17} aria-hidden="true" /></button>
        </div>
      </header>
      <aside className={`em-sidebar ${moDieuHuong ? 'em-sidebar-open' : ''}`}>
        <nav id="dieu-huong-chinh" aria-label="Điều hướng chính">
          <button type="button" className="em-nav-toggle" aria-label={thuGon ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            aria-pressed={thuGon} onClick={() => setThuGon(!thuGon)}><Menu size={18} aria-hidden="true" /></button>
          {nhomMenu.map(({ ten, muc }) => (
            <div key={ten}>
              <p className="em-nav-group">{ten}</p>
              <ul className="space-y-0.5">
                {muc.map(({ id, ten: tenMuc, BieuTuong = ChevronRight }) => {
                  const dangChon = mucDangChon === id
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        aria-current={dangChon ? 'page' : undefined}
                        onClick={() => denMuc(id)}
                        className="em-nav-link"
                        title={tenMuc}
                        aria-label={tenMuc}
                      >
                        <BieuTuong size={18} className="shrink-0" aria-hidden="true" />
                        <span>{tenMuc}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="em-content min-w-0">
        <div className="em-breadcrumb">
          <span>Không gian làm việc <ChevronRight size={14} aria-hidden="true" /> {tenMucDangChon}</span>
          <time className="capitalize">{ngayHienTai}</time>
        </div>
        <main className="em-main space-y-5">
          {children}
        </main>
        <footer className="em-footer"><span>Điều hành cuộc họp điện tử</span><span>Giao diện v1.0</span></footer>
      </div>
    </div>
  )
}
