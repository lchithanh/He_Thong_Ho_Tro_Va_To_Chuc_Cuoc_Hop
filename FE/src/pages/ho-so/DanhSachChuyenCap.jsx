import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

export default function DanhSachChuyenCap({
  loi,
  choChuyenCap,
  boLocHoSo,
  locHoSo,
  setCuocHopDangXem,
}) {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Hồ sơ chờ chuyển cấp</h1>
      {loi ? (
        <p role="alert">{loi}</p>
      ) : !choChuyenCap ? (
        <p role="status">Đang tải hồ sơ…</p>
      ) : (
        !choChuyenCap.length && <p>Chưa có hồ sơ được giao cho bạn chuyển cấp.</p>
      )}
      {!!choChuyenCap?.length && boLocHoSo('Ngày đồng ý chuyển cấp')}
      {choChuyenCap
        ?.filter((muc) => locHoSo(muc, muc.thoiGianDongYChuyenCap))
        .map((muc) => (
          <article
            key={muc.yeuCauChoGuiCapTrenId}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <h2 className="font-semibold">{muc.tieuDe}</h2>
              <p className="mt-1 text-sm text-slate-600">
                Lần trình #{muc.yeuCauChoGuiCapTrenId} · Đã qua duyệt cấp đầu
              </p>
              <p className="text-sm text-slate-600">
                Đồng ý chuyển cấp · {dinhDangNgayGio(muc.thoiGianDongYChuyenCap)}
              </p>
            </div>
            <button
              type="button"
              className="rounded-lg border px-3 py-2 text-sm font-semibold text-emerald-800"
              onClick={() => setCuocHopDangXem(muc.cuocHopId)}
            >
              Mở hồ sơ
            </button>
          </article>
        ))}
    </section>
  )
}
