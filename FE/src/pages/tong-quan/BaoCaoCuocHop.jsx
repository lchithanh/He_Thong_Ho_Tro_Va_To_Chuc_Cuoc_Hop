import { useState } from 'react'
import FileSpreadsheet from 'lucide-react/dist/esm/icons/file-spreadsheet.mjs'
import FileDown from 'lucide-react/dist/esm/icons/file-down.mjs'
import { khoang, phong, tongHop } from '../baoCao.js'
import { TEN_PHAM_VI, TEN_TRANG_THAI } from '../thu-ky/hienThiDeXuat.js'
import { baoKetQua } from '../../services/thongBaoThaoTac.js'

const lop = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm max-w-full'
const ngayVN = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' })
const luaChon = {
  '': 'Tất cả hồ sơ được xem',
  nguoiDeXuatId: 'Tôi đề xuất',
  nguoiChuTriId: 'Tôi chủ trì',
  thuKyCuocHopId: 'Tôi làm thư ký',
}

function BangThongKe({ tieuDe, duLieu }) {
  const tong = duLieu.reduce((sum, [, so]) => sum + so, 0)
  return (
    <section className="em-report-breakdown min-w-0">
      <h3 className="mb-2 font-semibold text-slate-800">{tieuDe}</h3>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-600">
            <tr>
              <th className="px-3 py-2">Nhóm</th>
              <th className="px-3 py-2 text-right">Số hồ sơ</th>
            </tr>
          </thead>
          <tbody>
            {duLieu.length ? (
              duLieu.map(([nhan, so]) => (
                <tr key={nhan} className="border-t border-slate-100">
                  <td className="px-3 py-2">
                    <span>{nhan}</span>
                    {tong > 0 && (
                      <div className="em-report-bar" aria-hidden="true">
                        <span style={{ width: (so / tong) * 100 + '%' }} />
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums">
                    {so}
                    {tong > 0 && (
                      <small className="block font-normal text-slate-500">
                        {Math.round((so / tong) * 100)}%
                      </small>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="2" className="px-3 py-3 text-slate-500">
                  Không có dữ liệu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default function BaoCaoCuocHop(props) {
  const [mo, setMo] = useState(false)
  return (
    <section className="em-dashboard-card">
      <button
        type="button"
        aria-expanded={mo}
        onClick={() => setMo(!mo)}
        className="flex w-full items-center gap-2 p-4 text-left text-sm font-semibold"
      >
        <FileSpreadsheet size={18} className="text-teal-700" /> Báo cáo cuộc họp
        <span className="ml-auto text-xs text-teal-700">
          {mo ? 'Thu gọn' : 'Xem thống kê và xuất báo cáo'}
        </span>
      </button>
      {mo && <NoiDung {...props} />}
    </section>
  )
}

function NoiDung({ danhSach = [], lich, nguoiDung }) {
  const [ky, setKy] = useState('thang')
  const [mocNgay, setMocNgay] = useState('tao')
  const [ngay, setNgay] = useState(ngayVN)
  const [pb, setPb] = useState('')
  const [vai, setVai] = useState('')
  const [trangThai, setTrangThai] = useState('')
  const [phamVi, setPhamVi] = useState('')
  const [loaiHinh, setLoaiHinh] = useState('')
  const [xuat, setXuat] = useState('')
  const khoangNgay = khoang(ngay, ky)
  const bc = tongHop(
    danhSach,
    lich,
    khoangNgay,
    pb,
    vai,
    nguoiDung?.nguoiDungId,
    nguoiDung?.maVaiTro,
    { trangThai, phamVi, loaiHinh, mocNgay },
  )
  const nhan = [
    (mocNgay === 'lich' ? 'Ngày họp theo lịch' : 'Ngày tạo hồ sơ') +
      (ky === 'tat' ? ' · Tất cả' : ' từ ' + khoangNgay.join(' đến ')),
    pb || 'Mọi phòng ban',
    phamVi ? TEN_PHAM_VI[phamVi] || phamVi : 'Mọi phạm vi',
    loaiHinh || 'Mọi hình thức',
    trangThai ? TEN_TRANG_THAI[trangThai] || trangThai : 'Mọi trạng thái',
    luaChon[vai],
  ].join(' · ')
  async function tai(kieu) {
    if (xuat || !bc.dong.length) return
    setXuat(kieu)
    try {
      const { taiBaoCao } = await import('../xuatBaoCao.js')
      await taiBaoCao(bc, nhan, kieu)
      baoKetQua('Đã tạo báo cáo ' + kieu)
    } catch {
      baoKetQua('Không tạo được báo cáo. Hãy thử lại với khoảng thời gian ngắn hơn.', false)
    } finally {
      setXuat('')
    }
  }

  function xoaLoc() {
    setMocNgay('tao')
    setKy('thang')
    setNgay(ngayVN())
    setPb('')
    setVai('')
    setTrangThai('')
    setPhamVi('')
    setLoaiHinh('')
  }
  return (
    <div className="space-y-4 border-t border-slate-200 p-4 text-sm">
      <div className="em-report-filter-heading">
        <h3 className="font-semibold">Phạm vi báo cáo</h3>
        <button type="button" className={lop} onClick={xoaLoc}>
          Về bộ lọc mặc định
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="min-w-0 space-y-1">
          <span className="block text-xs font-medium text-slate-600">Kỳ báo cáo</span>
          <select className={lop + ' w-full'} value={ky} onChange={(e) => setKy(e.target.value)}>
            <option value="ngay">Ngày</option>
            <option value="thang">Tháng</option>
            <option value="quy">Quý</option>
            <option value="nam">Năm</option>
            <option value="tat">Tất cả</option>
          </select>
        </label>
        <label className="min-w-0 space-y-1">
          <span className="block text-xs font-medium text-slate-600">Thống kê theo</span>
          <select
            className={lop + ' w-full'}
            value={mocNgay}
            onChange={(e) => setMocNgay(e.target.value)}
          >
            <option value="tao">Ngày tạo hồ sơ</option>
            <option value="lich" disabled={!lich}>
              Ngày họp theo lịch xác nhận
            </option>
          </select>
        </label>
        {ky !== 'tat' && (
          <label className="min-w-0 space-y-1">
            <span className="block text-xs font-medium text-slate-600">Ngày trong kỳ</span>
            <input
              type="date"
              className={lop + ' w-full'}
              value={ngay}
              onChange={(e) => {
                if (e.target.value && e.target.value.length === 10) setNgay(e.target.value)
              }}
            />
          </label>
        )}
        <label className="min-w-0 space-y-1">
          <span className="block text-xs font-medium text-slate-600">Phòng ban chủ trì</span>
          <select className={lop + ' w-full'} value={pb} onChange={(e) => setPb(e.target.value)}>
            <option value="">Tất cả phòng ban</option>
            {[...new Set(danhSach.map(phong))]
              .sort((a, b) => a.localeCompare(b, 'vi'))
              .map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
          </select>
        </label>
        <label className="min-w-0 space-y-1">
          <span className="block text-xs font-medium text-slate-600">Trạng thái</span>
          <select
            className={lop + ' w-full'}
            value={trangThai}
            onChange={(e) => setTrangThai(e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(TEN_TRANG_THAI).map(([ma, ten]) => (
              <option key={ma} value={ma}>
                {ten}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 space-y-1">
          <span className="block text-xs font-medium text-slate-600">Phạm vi cuộc họp</span>
          <select
            className={lop + ' w-full'}
            value={phamVi}
            onChange={(e) => setPhamVi(e.target.value)}
          >
            <option value="">Tất cả phạm vi</option>
            {Object.entries(TEN_PHAM_VI).map(([ma, ten]) => (
              <option key={ma} value={ma}>
                {ten}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 space-y-1">
          <span className="block text-xs font-medium text-slate-600">Hình thức</span>
          <select
            className={lop + ' w-full'}
            value={loaiHinh}
            onChange={(e) => setLoaiHinh(e.target.value)}
          >
            <option value="">Tất cả hình thức</option>
            <option value="TRUC_TIEP">Trực tiếp</option>
            <option value="TRUC_TUYEN">Trực tuyến</option>
          </select>
        </label>
        <label className="min-w-0 space-y-1">
          <span className="block text-xs font-medium text-slate-600">Vai trò của tôi</span>
          <select className={lop + ' w-full'} value={vai} onChange={(e) => setVai(e.target.value)}>
            {Object.entries(luaChon).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="em-report-export">
        <div className="min-w-0">
          <strong role="status">{bc.dong.length} hồ sơ trong báo cáo</strong>
          <p className="mt-1 text-xs text-slate-600 wrap-anywhere">{nhan}</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <button
            type="button"
            disabled={!bc.dong.length || !!xuat}
            aria-busy={xuat === 'Excel'}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-teal-700 px-3 py-2 font-semibold text-white disabled:opacity-50"
            onClick={() => tai('Excel')}
          >
            <FileSpreadsheet size={16} />
            {xuat === 'Excel' ? 'Đang tạo…' : 'Xuất Excel'}
          </button>
          <button
            type="button"
            disabled={!bc.dong.length || !!xuat}
            aria-busy={xuat === 'PDF'}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 font-semibold text-slate-700 disabled:opacity-50"
            onClick={() => tai('PDF')}
          >
            <FileDown size={16} />
            {xuat === 'PDF' ? 'Đang tạo…' : 'Xuất PDF'}
          </button>
        </div>
      </div>
      {!bc.dong.length ? (
        <p
          role="status"
          className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-slate-500"
        >
          Không có hồ sơ trong phạm vi đã chọn.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-4">
            {bc.so.map(([ten, so]) => (
              <div key={ten} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="text-xs text-slate-600">{ten}</span>
                <strong className="mt-1 block text-xl tabular-nums text-slate-900">{so}</strong>
              </div>
            ))}
          </div>
          <p className="text-xs leading-5 text-slate-500">{bc.ghiChu}</p>
          <div className="grid gap-4 md:grid-cols-2">
            <BangThongKe tieuDe="Cơ cấu theo trạng thái" duLieu={bc.trangThai} />
            <BangThongKe tieuDe="Thống kê theo phòng ban" duLieu={bc.phongBan} />
            <BangThongKe tieuDe="Thống kê theo phạm vi" duLieu={bc.phamVi} />
            <BangThongKe tieuDe="Thống kê theo hình thức" duLieu={bc.loaiHinh} />
          </div>
          <section className="min-w-0 space-y-2">
            <h3 className="font-semibold text-slate-800">Danh sách chi tiết hồ sơ</h3>
            <div className="max-h-[28rem] overflow-auto rounded-lg border border-slate-200">
              <table className="min-w-[1050px] w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-100 text-slate-700">
                  <tr>
                    {bc.cot.map((c) => (
                      <th key={c} className="px-3 py-2 font-semibold">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bc.dong.map((row, i) => (
                    <tr
                      key={row[0] + '-' + i}
                      className="border-t border-slate-100 odd:bg-white even:bg-slate-50"
                    >
                      {row.map((cell, j) => (
                        <td key={j} className="px-3 py-2">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
