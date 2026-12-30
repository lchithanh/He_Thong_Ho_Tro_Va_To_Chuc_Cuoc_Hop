import ThanhTrangThai from '../../components/giao-dien/ThanhTrangThai.jsx'
import { MUC_HO_SO } from '../../components/giao-dien/thongKeTrangThai.js'
import { LocKhoangNgay } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_TRUONG } from '../../components/giao-dien/quyChuanGiaoDien.js'
import { TEN_PHAM_VI, TEN_TRANG_THAI } from '../thu-ky/hienThiDeXuat.js'
import BangDeXuatDuocGiao from './BangDeXuatDuocGiao.jsx'
import { locDanhSachHoSo } from './locDanhSachHoSo.js'

function BoLoc({ boLoc }) {
  const {
    tuKhoa,
    setTuKhoa,
    phamVi,
    setPhamVi,
    trangThai,
    setTrangThai,
    khoangNgay,
    setKhoangNgay,
    xoaBoLoc,
  } = boLoc
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="grid min-w-0 grow basis-52 gap-1 text-xs font-medium">
        Tên hoặc mã cuộc họp
        <input
          type="search"
          placeholder="Tìm hồ sơ…"
          value={tuKhoa}
          onChange={(event) => setTuKhoa(event.target.value)}
          className={LOP_TRUONG}
        />
      </label>
      <label className="grid min-w-0 grow gap-1 text-xs font-medium">
        Phạm vi
        <select
          value={phamVi}
          onChange={(event) => setPhamVi(event.target.value)}
          className={LOP_TRUONG}
        >
          <option value="">Tất cả phạm vi</option>
          {Object.entries(TEN_PHAM_VI).map(([ma, ten]) => (
            <option key={ma} value={ma}>
              {ten}
            </option>
          ))}
        </select>
      </label>

      <label className="grid min-w-0 grow gap-1 text-xs font-medium">
        Trạng thái
        <select
          value={trangThai}
          onChange={(event) => setTrangThai(event.target.value)}
          className={LOP_TRUONG}
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(TEN_TRANG_THAI).map(([ma, ten]) => (
            <option key={ma} value={ma}>
              {ten}
            </option>
          ))}
        </select>
      </label>
      <LocKhoangNgay khoangNgay={khoangNgay} onKhoangNgay={setKhoangNgay} ten="Ngày tạo đề xuất" />

      <button
        type="button"
        className="min-h-10 text-sm font-semibold text-emerald-800 hover:underline phong-toi:text-phong-xanh"
        onClick={xoaBoLoc}
      >
        Xóa bộ lọc
      </button>
    </div>
  )
}

export default function DanhSachHoSo({ danhSach, loi, boLoc, onMoHoSo, phanTrang, onDoiTrang }) {
  const { tuKhoa, phamVi, trangThai, setTrangThai, khoangNgay } = boLoc
  const ketQua = phanTrang ? danhSach : locDanhSachHoSo(danhSach, boLoc)
  return (
    <div className="min-w-0 space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Đề xuất cuộc họp</h1>
        {danhSach && (
          <span role="status" className="text-sm font-medium">
            {phanTrang?.tongSo ?? ketQua.length} / {phanTrang?.tongToanBo ?? danhSach.length} hồ sơ
          </span>
        )}
      </header>
      <ThanhTrangThai
        cacMuc={MUC_HO_SO}
        danhSach={danhSach}
        dangChon={trangThai}
        thongKe={phanTrang?.thongKe}
        onChon={setTrangThai}
      />
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 phong-toi:bg-phong-mat phong-toi:border-phong-vien">
        {(phanTrang || danhSach?.length > 0) && <BoLoc boLoc={boLoc} />}
        <BangDeXuatDuocGiao
          key={JSON.stringify([tuKhoa.trim(), phamVi, trangThai, khoangNgay])}
          loi={loi}
          danhSach={danhSach}
          danhSachHienThi={ketQua}
          phanTrang={phanTrang}
          onDoiTrang={onDoiTrang}
          setCuocHopDangXem={onMoHoSo}
        />
      </section>
    </div>
  )
}
