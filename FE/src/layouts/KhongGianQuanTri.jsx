import { useState } from 'react'
import Building2 from 'lucide-react/dist/esm/icons/building-2.mjs'
import DoorOpen from 'lucide-react/dist/esm/icons/door-open.mjs'
import LayoutDashboard from 'lucide-react/dist/esm/icons/layout-dashboard.mjs'
import LogOut from 'lucide-react/dist/esm/icons/log-out.mjs'
import Menu from 'lucide-react/dist/esm/icons/menu.mjs'
import MonitorCog from 'lucide-react/dist/esm/icons/monitor-cog.mjs'
import UserRoundCog from 'lucide-react/dist/esm/icons/user-round-cog.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import TongQuanQuanTri from '../pages/quantri/TongQuanQuanTri.jsx'
import DanhMucQuanTri from '../pages/quantri/DanhMucQuanTri.jsx'
import PhanCongThuKy from '../pages/quantri/PhanCongThuKy.jsx'

const NHOM_MENU = [
  { id: 'tong-quan', ten: 'Tổng quan hệ thống', BieuTuong: LayoutDashboard },
  { id: 'tai-khoan', loai: 'users', ten: 'Quản lý tài khoản', BieuTuong: Users },
  { id: 'phong-ban', loai: 'departments', ten: 'Quản lý phòng ban', BieuTuong: Building2 },
  { id: 'phong-hop', loai: 'meeting-rooms', ten: 'Quản lý phòng họp', BieuTuong: DoorOpen },
  { id: 'thiet-bi', loai: 'equipment', ten: 'Quản lý thiết bị', BieuTuong: MonitorCog },
  { id: 'phan-cong', ten: 'Phân công thư ký', BieuTuong: UserRoundCog },
]

export default function KhongGianQuanTri({ nguoiDung, onDangXuat }) {
  const [mucDangChon, setMucDangChon] = useState('tong-quan')
  const [menuMo, setMenuMo] = useState(false)
  const muc = NHOM_MENU.find((item) => item.id === mucDangChon) ?? NHOM_MENU[0]
  const chuCaiDau = nguoiDung.hoTen?.trim().split(/\s+/).at(-1)?.[0] || 'A'

  function chonMuc(id) {
    setMucDangChon(id)
    setMenuMo(false)
  }

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <span className="adm-brand-icon"><LayoutDashboard size={21} aria-hidden="true" /></span>
          <div>
            <strong>eMeeting</strong>
            <span>Hệ thống quản lý cuộc họp</span>
          </div>
          <button type="button" className="adm-icon-btn adm-menu-toggle" aria-expanded={menuMo}
            aria-label={menuMo ? 'Đóng điều hướng' : 'Mở điều hướng'} onClick={() => setMenuMo((value) => !value)}>
            <Menu size={18} aria-hidden="true" />
          </button>
        </div>
        <nav className="adm-nav" data-open={menuMo} aria-label="Điều hướng quản trị">
          <div className="adm-nav-group">
            <p>QUẢN TRỊ HỆ THỐNG</p>
            {NHOM_MENU.map(({ id, ten, BieuTuong }) => (
              <button type="button" key={id} aria-current={mucDangChon === id ? 'page' : undefined}
                onClick={() => chonMuc(id)}>
                <BieuTuong size={18} aria-hidden="true" />
                <span>{ten}</span>
              </button>
            ))}
          </div>
        </nav>
      </aside>

      <div className="adm-workspace">
        <header className="adm-topbar">
          <p><LayoutDashboard size={17} aria-hidden="true" /><span>Quản trị hệ thống / <strong>{muc.ten}</strong></span></p>
          <div className="adm-profile">
            <span className="adm-avatar" aria-hidden="true">{chuCaiDau.toLocaleUpperCase('vi')}</span>
            <div>
              <strong>{nguoiDung.hoTen}</strong>
              <span>{nguoiDung.tenVaiTro || 'Quản trị viên'}</span>
            </div>
            <button type="button" className="adm-icon-btn" aria-label="Đăng xuất" title="Đăng xuất" onClick={onDangXuat}>
              <LogOut size={17} aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="adm-main">
          {mucDangChon === 'tong-quan' && <TongQuanQuanTri token={nguoiDung.token} onChonMuc={chonMuc} />}
          {mucDangChon === 'phan-cong' && <PhanCongThuKy token={nguoiDung.token} />}
          {muc.loai && (
            <DanhMucQuanTri
              token={nguoiDung.token}
              loai={muc.loai}
              nguoiDungId={nguoiDung.nguoiDungId}
              onXemThietBi={() => chonMuc('thiet-bi')}
            />
          )}
        </main>
      </div>
    </div>
  )
}
