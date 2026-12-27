import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import { layNhanTrangThaiHoSo, TEN_TRANG_THAI } from '../thu-ky/hienThiDeXuat.js'

export default function DanhSachBanGiao({
  tuViecChoXuLy,
  loi,
  daGiao,
  boLocHoSo,
  tuKhoa,
  trangThai,
  khoangNgay,
  locHoSo,
  setCuocHopDangXem,
}) {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">
        {tuViecChoXuLy ? 'Cuộc họp cần chuẩn bị' : 'Cuộc họp được giao'}
      </h1>
      {loi ? (
        <p role="alert">{loi}</p>
      ) : !daGiao ? (
        <p role="status">Đang tải hồ sơ…</p>
      ) : (
        !daGiao.length && (
          <p>{tuViecChoXuLy ? 'Chưa có cuộc họp cần chuẩn bị.' : 'Chưa có hồ sơ được bàn giao.'}</p>
        )
      )}
      {!!daGiao?.length &&
        boLocHoSo('Ngày tạo hồ sơ', [
          ['', 'Tất cả'],
          ...Array.from(new Set(daGiao.map((muc) => layNhanTrangThaiHoSo(muc))), (ma) => [
            ma,
            TEN_TRANG_THAI[ma] ?? ma,
          ]),
        ])}
      <PhanTrangCuocHop
        key={JSON.stringify([tuKhoa, trangThai, khoangNgay])}
        danhSach={daGiao?.filter((muc) => locHoSo(muc, muc.ngayTao, layNhanTrangThaiHoSo(muc)))}
      >
        {(ds) =>
          ds.map((muc) => (
            <article
              key={muc.cuocHopId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div>
                <h2 className="font-semibold">{muc.tieuDe}</h2>
                <p className="mt-1 text-sm text-emerald-800">
                  {muc.daHoanTatHoSo
                    ? 'Đã hoàn tất hồ sơ'
                    : muc.trangThai === 'DANG_CHUAN_BI'
                      ? 'Đang cập nhật kế hoạch đã bàn giao'
                      : 'Đã bàn giao hồ sơ'}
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
          ))
        }
      </PhanTrangCuocHop>
    </section>
  )
}
