import HopThongBao from '../components/HopThongBao.jsx'
import { useEffect, useRef, useState } from 'react'
import Search from 'lucide-react/dist/esm/icons/search.mjs'
import { khopTuKhoa } from '../components/giaoDienPhongHop.js'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down.mjs'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'
import LayoutDashboard from 'lucide-react/dist/esm/icons/layout-dashboard.mjs'
import LogOut from 'lucide-react/dist/esm/icons/log-out.mjs'
import Menu from 'lucide-react/dist/esm/icons/menu.mjs'
import PanelLeftClose from 'lucide-react/dist/esm/icons/panel-left-close.mjs'
import PanelLeftOpen from 'lucide-react/dist/esm/icons/panel-left-open.mjs'
import X from 'lucide-react/dist/esm/icons/x.mjs'

const NHOM_DIEU_HUONG = [
  { id: 'dieu-hanh', ten: 'Điều hành', ids: ['lich-hop'] },
  { id: 'xu-ly', ten: 'Xử lý hồ sơ', ids: ['de-xuat-cua-toi', 'de-xuat', 'ho-so-ra-soat', 'ho-so-chuyen-cap', 'ho-so-cho-duyet', 'phan-hoi-ke-hoach'] },
  { id: 'tham-du', ten: 'Tổ chức và tham dự', ids: ['cuoc-hop-duoc-giao', 'loi-moi', 'phan-hoi-doi-lich'] },
  { id: 'sau-hop', ten: 'Trong và sau họp', ids: ['bau-chon', 'tao-bieu-quyet', 'tham-gia-bieu-quyet', 'van-ban-cho-phat-hanh', 'ho-so-sau-hop', 'van-ban-da-phat-hanh'] },
  { id: 'quan-tri', ten: 'Quản trị hệ thống', ids: ['tai-khoan', 'phong-ban', 'phong-hop', 'thiet-bi', 'phan-cong-thu-ky'] },
]

const MUC_TONG_QUAN = { id: 'tong-quan', ten: 'Tổng quan hệ thống', BieuTuong: LayoutDashboard }

function NutDieuHuong({ muc, dangChon, onChon, so }) {
  const { id, ten, BieuTuong = ChevronRight } = muc
  return (
    <button type="button" className="em-nav-link" title={so > 0 ? `${ten} · ${so} mục cần xử lý` : ten}
      aria-label={so > 0 ? `${ten}, ${so} mục cần xử lý` : ten}
      aria-current={dangChon ? 'page' : undefined} onClick={() => onChon(id)}>
      <BieuTuong size={18} aria-hidden="true" />
      <span>{ten}</span>
      {so > 0 && <span aria-hidden="true" className="em-nav-badge">{so > 99 ? '99+' : so}</span>}
    </button>
  )
}

export default function BoCucChung({
  nguoiDung,
  onDangXuat,
  dieuHuong = [],
  soMuc = {},
  mucDangChon,
  tenTrang,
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
  const [thuGon, setThuGon] = useState(false)
  const [tuKhoa, setTuKhoa] = useState('')
  const [nhomThuGon, setNhomThuGon] = useState({})
  const nutMenuDienThoai = useRef(null)
  const oTimKiem = useRef(null)

  useEffect(() => {
    function moTimKiem(event) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      oTimKiem.current?.focus()
    }
    window.addEventListener('keydown', moTimKiem)
    return () => window.removeEventListener('keydown', moTimKiem)
  }, [])

  function dongDieuHuong() {
    setMoDieuHuong(false)
    nutMenuDienThoai.current?.focus()
  }

  function dongKhiNhanEscape(event) {
    if (moDieuHuong && event.key === 'Escape') {
      event.preventDefault()
      dongDieuHuong()
    }
  }

  function denMuc(id) {
    if (moDieuHuong) dongDieuHuong()
    setTuKhoa('')
    onChonMuc(id)
  }
  const [ngayHienTai] = useState(() => new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }))

  const nhomMenu = NHOM_DIEU_HUONG.map(({ id, ten, ids }) => ({
    id,
    ten,
    muc: ids.map((idMuc) => dieuHuong.find((muc) => muc.id === idMuc)).filter(Boolean),
  })).filter(({ muc }) => muc.length > 0)
  const mucKhac = dieuHuong.filter(({ id }) => !NHOM_DIEU_HUONG.some(({ ids }) => ids.includes(id)))
  if (mucKhac.length > 0) nhomMenu.push({ id: 'khac', ten: 'Khác', muc: mucKhac })

  return (
    <div className={`em-shell ${thuGon ? 'em-shell-collapsed' : ''}`}>
      <header className="em-header">
        <div className="em-header-location">
          <button type="button" className="em-header-action em-mobile-menu" ref={nutMenuDienThoai}
            onKeyDown={dongKhiNhanEscape}
            aria-label={moDieuHuong ? 'Đóng điều hướng' : 'Mở điều hướng'}
            aria-controls="dieu-huong-chinh" aria-expanded={moDieuHuong}
            onClick={() => setMoDieuHuong((hienTai) => !hienTai)}>
            {moDieuHuong ? <X size={19} /> : <Menu size={19} />}
          </button>
          <button type="button" className="em-brand-home" aria-label="Về tổng quan" onClick={() => denMuc('tong-quan')}>
            <CalendarDays size={20} aria-hidden="true" />
          </button>
          <div className="em-header-path">
            <strong className="em-header-title">eMeeting</strong>
            <span className="em-header-subtitle">Hệ thống quản lý cuộc họp</span>
            <time className="em-work-date capitalize">{ngayHienTai}</time>
          </div>
        </div>
        <div className="em-header-center">
          {mucDangChon !== 'tong-quan' && <div className="em-location" aria-label="Vị trí hiện tại">
            <button type="button" onClick={() => denMuc('tong-quan')}>Tổng quan</button>
            <ChevronRight size={12} /> <strong>{tenTrang || tenMucDangChon}</strong>
          </div>}
        <div className="em-search">
          <form onSubmit={(event) => {
            event.preventDefault()
            const ketQua = cacMuc.find(({ ten }) => khopTuKhoa(ten, tuKhoa))
            if (tuKhoa.trim() && ketQua) denMuc(ketQua.id)
          }}>
            <Search size={16} aria-hidden="true" />
            <input ref={oTimKiem} type="search" aria-label="Tìm chức năng" placeholder="Tìm chức năng…" value={tuKhoa}
              aria-keyshortcuts="Control+K Meta+K"
              onChange={(event) => setTuKhoa(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Escape') setTuKhoa('') }} />
            <kbd className="em-search-shortcut" aria-hidden="true">Ctrl K</kbd>
          </form>
          {tuKhoa.trim() && <div className="em-search-results">
            {cacMuc.filter(({ ten }) => khopTuKhoa(ten, tuKhoa)).map(({ id, ten }) =>
              <button type="button" key={id} onClick={() => denMuc(id)}>{ten}</button>
            )}
            {!cacMuc.some(({ ten }) => khopTuKhoa(ten, tuKhoa)) && <p>Không tìm thấy chức năng.</p>}
          </div>}
        </div>
        </div>
        <div className="em-header-user">
          <HopThongBao token={nguoiDung.token} onMoLienQuan={onMoThongBao} />
          <span className="em-avatar" aria-hidden="true">{chuCaiDau.toLocaleUpperCase('vi')}</span>
          <div className="hidden min-w-0 sm:block">
            <p className="max-w-40 truncate text-sm font-semibold">{nguoiDung.hoTen}</p>
            {nguoiDung.tenPhongBan && <p className="max-w-40 truncate text-xs text-slate-600">{nguoiDung.tenPhongBan}</p>}
            <p className="text-xs text-slate-600">{vaiTro}</p>
          </div>
          <button type="button" className="em-header-action" aria-label="Đăng xuất" title="Đăng xuất"
            onClick={onDangXuat}><LogOut size={17} aria-hidden="true" /></button>
        </div>
      </header>
      <aside className={`em-sidebar ${moDieuHuong ? 'em-sidebar-open' : ''}`}>
        <nav id="dieu-huong-chinh" aria-label="Điều hướng chính" onKeyDown={dongKhiNhanEscape}>
          <div className="em-nav-home">
            <div className="em-nav-caption"><span>Tổng quan</span>
          <button type="button" className="em-header-action em-nav-toggle"
            aria-label={thuGon ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            aria-controls="dieu-huong-chinh" aria-pressed={thuGon}
            onClick={() => setThuGon((hienTai) => !hienTai)}>
            {thuGon ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
          </button>
            </div>
            <NutDieuHuong muc={MUC_TONG_QUAN} dangChon={mucDangChon === MUC_TONG_QUAN.id} onChon={denMuc} />
          </div>
          <div className="em-nav-groups">
            {nhomMenu.map(({ id, ten, muc }) => {
              const coMucDangChon = muc.some((mucMenu) => mucMenu.id === mucDangChon)
              const mocThuGon = nhomThuGon[id]
              const anNhom = mocThuGon !== undefined && (!coMucDangChon || mocThuGon === mucDangChon)
              return (
                <div key={id} className="em-nav-section" data-active={coMucDangChon || undefined}>
                  <button type="button" className="em-nav-group" aria-expanded={!anNhom}
                    aria-controls={`menu-${id}`}
                    onClick={() => setNhomThuGon((hienTai) => ({
                      ...hienTai,
                      [id]: anNhom ? undefined : mucDangChon,
                    }))}>
                    <span>{ten}</span>
                    <ChevronDown size={15} aria-hidden="true" />
                  </button>
                  <ul id={`menu-${id}`} className="em-nav-items" data-collapsed={anNhom || undefined}>
                    {muc.map((mucMenu) => (
                      <li key={mucMenu.id}>
                        <NutDieuHuong muc={mucMenu} dangChon={mucDangChon === mucMenu.id} onChon={denMuc} so={soMuc[mucMenu.id]} />
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </nav>
      </aside>

      <main className="em-main min-w-0 space-y-5">
        {children}
      </main>
    </div>
  )
}
