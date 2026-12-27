import { NHOM } from './hopThu.js'
import { NhanLoaiThongBao } from './NhanLoaiThongBao.jsx'
import { PhanTrangThongBao } from './PhanTrangThongBao.jsx'
import { ChoDuLieu } from './TrangThaiCho.jsx'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'
import Search from 'lucide-react/dist/esm/icons/search.mjs'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'
import { LOP_CHU_PHU, LOP_TRUONG } from './giaoDienPhongHop.js'

export function DanhSachThongBao({
  loc,
  setLoc,
  setTrang,
  danhSach,
  soLuong,
  tuKhoa,
  setTuKhoa,
  sapXep,
  setSapXep,
  loiTai,
  danhSachHienThi,
  dangLuu,
  dangTai,
  xem,
  ketQua,
  trangHienTai,
  coTrang,
  setCoTrang,
}) {
  return (
    <>
      <nav
        aria-label="Lọc hộp thông báo"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 phong-toi:border-phong-vien"
      >
        {NHOM.map(([ma, ten]) => (
          <button
            type="button"
            key={ma}
            aria-pressed={ma === loc}
            className={`rounded-lg px-3 py-2 font-semibold ${ma === loc ? 'bg-blue-800 text-white' : 'hover:bg-blue-50 phong-toi:hover:bg-phong-mat-noi'}`}
            onClick={() => {
              setLoc(ma)
              setTrang(0)
            }}
          >
            {ten}{' '}
            <span
              className={`ms-1 rounded-full px-2 py-0.5 tabular-nums ${ma === 'chua-doc' ? 'em-unread-count' : 'bg-slate-100 text-slate-800'}`}
            >
              {danhSach ? soLuong[ma] : '…'}
            </span>
          </button>
        ))}
      </nav>
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-52 flex-1">
          <span className="sr-only">Tìm kiếm thông báo</span>
          <Search
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-500"
          />
          <input
            type="search"
            className={LOP_TRUONG + ' pl-10'}
            placeholder="Tìm kiếm thông báo…"
            value={tuKhoa}
            maxLength={150}
            onChange={(event) => {
              setTuKhoa(event.target.value)
              setTrang(0)
            }}
          />
        </label>
        <select
          className={LOP_TRUONG + ' w-auto'}
          aria-label="Sắp xếp thông báo"
          value={sapXep}
          onChange={(event) => {
            setSapXep(event.target.value)
            setTrang(0)
          }}
        >
          <option value="moi">Mới nhất trước</option>
          <option value="cu">Cũ nhất trước</option>
        </select>
      </div>
      {!danhSach && !loiTai && <ChoDuLieu>Đang tải thông báo…</ChoDuLieu>}
      {danhSach && danhSachHienThi.length === 0 && (
        <p className={LOP_CHU_PHU}>Không có thông báo phù hợp.</p>
      )}
      {danhSach && (
        <>
          <ul className="space-y-2">
            {danhSachHienThi.map((muc) => (
              <li
                key={muc.id}
                className={`grid gap-2 rounded-xl border px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] ${
                  muc.daDoc
                    ? 'border-slate-200 phong-toi:border-phong-vien'
                    : 'border-blue-200 bg-blue-50 phong-toi:border-phong-vien-xanh phong-toi:bg-phong-nhan-xanh'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-start gap-2">
                    {!muc.daDoc && (
                      <span
                        className="mt-1.5 size-2 shrink-0 rounded-full em-unread-dot"
                        aria-label="Chưa đọc"
                        role="img"
                      />
                    )}
                    <div className="flex flex-1 flex-wrap gap-2 items-center">
                      <h3 className="wrap-anywhere font-bold">{muc.tieuDe}</h3>
                      <NhanLoaiThongBao muc={muc} />
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 wrap-anywhere">{muc.noiDung}</p>
                  <button
                    type="button"
                    className="mt-1 inline-flex min-h-8 items-center gap-1 font-semibold text-blue-800 hover:underline phong-toi:text-phong-xanh"
                    disabled={dangLuu || (dangTai && !muc.daDoc)}
                    onClick={() => xem(muc)}
                  >
                    Xem chi tiết
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                </div>
                <time className={LOP_CHU_PHU + ' whitespace-nowrap tabular-nums'}>
                  {dinhDangNgayGio(muc.ngayTao)}
                </time>
              </li>
            ))}
          </ul>
          <PhanTrangThongBao
            tong={ketQua.length}
            trang={trangHienTai}
            coTrang={coTrang}
            onTrang={setTrang}
            onCoTrang={(muc) => {
              setCoTrang(muc)
              setTrang(0)
            }}
          />
        </>
      )}
    </>
  )
}
