import NhanTrangThai from './NhanTrangThaiDeXuat.jsx'
import NoiDungPhanHoi from './NoiDungPhanHoi.jsx'
import { canChinhSuaKeHoach } from '../thu-ky/hienThiDeXuat.js'

export default function DanhSachPhanHoi({
  tuViecChoXuLy,
  setLanTai,
  loi,
  phanHoi,
  boLocHoSo,
  locHoSo,
  setCuocHopDangXem,
}) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          {tuViecChoXuLy ? 'Kế hoạch cần chỉnh sửa' : 'Phản hồi kế hoạch'}
        </h1>
        <button
          type="button"
          onClick={() => setLanTai((lan) => lan + 1)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
        >
          Tải lại
        </button>
      </div>
      {loi ? (
        <p role="alert" className="text-sm text-red-800">
          {loi}
        </p>
      ) : phanHoi == null ? (
        <p role="status">Đang tải phản hồi…</p>
      ) : (
        !phanHoi.length && (
          <p className="text-sm text-slate-600">
            {tuViecChoXuLy
              ? 'Chưa có kế hoạch cần chỉnh sửa.'
              : 'Chưa có kế hoạch bị trả lại hoặc từ chối.'}
          </p>
        )
      )}
      {!!phanHoi?.length &&
        boLocHoSo('Ngày phản hồi', [
          ['', 'Tất cả'],
          ['TRA_LAI', 'Trả lại'],
          ['MO_LAI', 'Đã mở lại'],
          ['TU_CHOI', 'Từ chối'],
        ])}
      {phanHoi
        ?.filter((muc) => locHoSo(muc, muc.phanHoiKeHoach.thoiGian, muc.phanHoiKeHoach.trangThai))
        .map((muc) => (
          <article
            key={muc.cuocHopId}
            className="space-y-2 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold">{muc.tieuDe}</h2>
              <NhanTrangThai trangThai={muc.phanHoiKeHoach.trangThai} />
            </div>
            <NoiDungPhanHoi phanHoi={muc.phanHoiKeHoach} />
            <button
              type="button"
              onClick={() => setCuocHopDangXem(muc.cuocHopId)}
              className="text-sm font-semibold text-emerald-800 underline"
            >
              {canChinhSuaKeHoach(muc) ? 'Chỉnh sửa và trình lại' : 'Xem hồ sơ'}
            </button>
          </article>
        ))}
    </section>
  )
}
