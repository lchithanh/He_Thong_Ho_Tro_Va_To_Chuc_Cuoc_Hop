import HopThongBao from '../../components/HopThongBao.jsx'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'
import LogOut from 'lucide-react/dist/esm/icons/log-out.mjs'
import Menu from 'lucide-react/dist/esm/icons/menu.mjs'
import X from 'lucide-react/dist/esm/icons/x.mjs'
import TimKiemChucNang from './TimKiemChucNang.jsx'

export default function ThanhDauTrang({
  nguoiDung,
  onDangXuat,
  onMoThongBao,
  vaiTro,
  chuCaiDau,
  ngayHienTai,
  mucDangChon,
  tenTrang,
  tenMucDangChon,
  cacMuc,
  moDieuHuong,
  setMoDieuHuong,
  nutMenuDienThoai,
  dongKhiNhanEscape,
  tuKhoa,
  setTuKhoa,
  oTimKiem,
  denMuc,
}) {
  return (
    <header className="em-header">
      <div className="em-header-location">
        <button
          type="button"
          className="em-header-action em-mobile-menu focus-visible:outline-2 focus-visible:outline-blue-600"
          ref={nutMenuDienThoai}
          onKeyDown={dongKhiNhanEscape}
          aria-label={moDieuHuong ? 'Đóng điều hướng' : 'Mở điều hướng'}
          aria-controls="dieu-huong-chinh"
          aria-expanded={moDieuHuong}
          onClick={() => setMoDieuHuong((hienTai) => !hienTai)}
        >
          {moDieuHuong ? <X size={19} /> : <Menu size={19} />}
        </button>
        <button
          type="button"
          className="em-brand-home"
          aria-label="Về tổng quan"
          onClick={() => denMuc('tong-quan')}
        >
          <CalendarDays size={20} aria-hidden="true" />
        </button>
        <div className="em-header-path">
          <strong className="em-header-title">eMeeting</strong>
          <span className="em-header-subtitle">Hệ thống quản lý cuộc họp</span>
          <time className="em-work-date capitalize">{ngayHienTai}</time>
        </div>
      </div>
      <div className="em-header-center">
        {mucDangChon !== 'tong-quan' && (
          <div className="em-location" aria-label="Vị trí hiện tại">
            <button type="button" onClick={() => denMuc('tong-quan')}>
              Tổng quan
            </button>
            <ChevronRight size={12} /> <strong>{tenTrang || tenMucDangChon}</strong>
          </div>
        )}
        <TimKiemChucNang
          cacMuc={cacMuc}
          tuKhoa={tuKhoa}
          setTuKhoa={setTuKhoa}
          oTimKiem={oTimKiem}
          denMuc={denMuc}
        />
      </div>
      <div className="em-header-user">
        <HopThongBao token={nguoiDung.token} onMoLienQuan={onMoThongBao} />
        <span className="em-avatar" aria-hidden="true">
          {chuCaiDau.toLocaleUpperCase('vi')}
        </span>
        <div className="hidden min-w-0 sm:block">
          <p className="max-w-40 truncate text-sm font-semibold">{nguoiDung.hoTen}</p>
          {nguoiDung.tenPhongBan && (
            <p className="max-w-40 truncate text-xs text-slate-600">{nguoiDung.tenPhongBan}</p>
          )}
          <p className="text-xs text-slate-600">{vaiTro}</p>
        </div>
        <button
          type="button"
          className="em-header-action focus-visible:outline-2 focus-visible:outline-blue-600"
          aria-label="Đăng xuất"
          title="Đăng xuất"
          onClick={onDangXuat}
        >
          <LogOut size={17} aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
