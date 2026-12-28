import { useState } from 'react'
import { NoiDungTongQuan } from '../src/pages/tong-quan/TrangTongQuan.jsx'
import DanhSachHoSo from '../src/pages/ho-so/DanhSachHoSo.jsx'
import useBoLocHoSo from '../src/pages/ho-so/useBoLocHoSo.js'
import { hoSoMau, nguoiDung, duLieuLich } from './duLieu.js'
import PhongMau from './PhongMau.jsx'

export default function XemThu() {
  const [trang, mo] = useState('Tổng quan')
  const [trong, datTrong] = useState(false)
  const [thongBao, bao] = useState('')
  const boLoc = useBoLocHoSo()
  const danhSach = trong ? [] : hoSoMau
  function chuyenTrang(ten) {
    mo(ten)
    bao('')
  }
  function xem(id) {
    bao('Mở hồ sơ CH-' + id + ' trong ứng dụng chính.')
  }
  return (
    <main className="em-shell block! mx-auto min-h-screen max-w-7xl bg-slate-50 p-3 text-slate-900 sm:p-6">
      <nav
        aria-label="Xem thử giao diện"
        className="mb-5 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4"
      >
        <strong className="mr-4">eMeeting · Dữ liệu mẫu</strong>
        {['Tổng quan', 'Hồ sơ', 'Phòng họp'].map((ten) => (
          <button
            type="button"
            key={ten}
            aria-pressed={trang === ten}
            onClick={() => chuyenTrang(ten)}
            className="rounded-lg px-3 py-2 text-sm font-semibold aria-pressed:bg-teal-800 aria-pressed:text-white"
          >
            {ten}
          </button>
        ))}
        {trang !== 'Phòng họp' && (
          <label className="flex items-center gap-2 text-sm sm:ml-auto">
            <input
              type="checkbox"
              checked={trong}
              onChange={(e) => {
                datTrong(e.target.checked)
                bao('')
              }}
            />
            Danh sách trống
          </label>
        )}
      </nav>
      {thongBao && (
        <p role="status" className="mb-3 text-sm text-teal-800">
          {thongBao}
        </p>
      )}
      {trang === 'Tổng quan' && (
        <NoiDungTongQuan
          danhSach={danhSach}
          nguoiDung={nguoiDung}
          coLichHop
          duLieuLich={trong ? { ...duLieuLich, lich: [] } : duLieuLich}
          cacMucXuLy={['lich-hop', 'loi-moi']}
          duLieuViec={{ 'loi-moi': { hoSo: danhSach.slice(1, 2) } }}
          coTheMoDanhSach
          onMoDanhSach={() => chuyenTrang('Hồ sơ')}
          onXemCuocHop={xem}
          onMoMuc={(id) => bao('Mở ' + id + ' trong ứng dụng chính.')}
          onSoanVanBan={(id, loai) =>
            bao(
              'Soạn ' +
                (loai === 'bien-ban' ? 'biên bản' : 'kết luận') +
                ' cho CH-' +
                id +
                ' trong ứng dụng chính.',
            )
          }
        />
      )}
      {trang === 'Hồ sơ' && <DanhSachHoSo danhSach={danhSach} boLoc={boLoc} onMoHoSo={xem} />}
      {trang === 'Phòng họp' && <PhongMau />}
    </main>
  )
}
