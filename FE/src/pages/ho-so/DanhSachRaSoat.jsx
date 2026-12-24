import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

export default function DanhSachRaSoat({ loi, danhSach, boLocHoSo, daLoc, setCuocHopDangXem }) {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Hồ sơ chờ rà soát</h1>
      {loi ? (
        <p role="alert">{loi}</p>
      ) : !danhSach ? (
        <p role="status">Đang tải hồ sơ…</p>
      ) : (
        !danhSach.length && <p>Chưa có hồ sơ chờ rà soát.</p>
      )}
      {!!danhSach?.length && boLocHoSo('Ngày trình rà soát')}
      {!!danhSach?.length && !daLoc.length && <p>Không tìm thấy hồ sơ phù hợp.</p>}
      {daLoc?.map((muc) => (
        <article
          key={muc.yeuCauPheDuyetId}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
        >
          <div>
            <h2 className="font-semibold">{muc.tieuDe}</h2>
            <p className="text-sm text-slate-600">Đã trình {dinhDangNgayGio(muc.thoiGianTrinh)}</p>
          </div>
          <button
            type="button"
            className="rounded-lg border px-3 py-2 text-sm font-semibold text-emerald-800"
            onClick={() => setCuocHopDangXem(muc.cuocHopId)}
          >
            Xem hồ sơ
          </button>
        </article>
      ))}
    </section>
  )
}
