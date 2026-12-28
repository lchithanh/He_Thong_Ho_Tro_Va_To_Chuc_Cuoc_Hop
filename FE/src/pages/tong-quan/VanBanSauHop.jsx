import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

export default function VanBanSauHop({ danhSach, onSoanVanBan }) {
  const canSoan = []
  for (const hop of danhSach ?? []) {
    if (hop.trangThai === 'DA_KET_THUC' && hop.duocToChuc && !hop.daHoanTatHoSo) canSoan.push(hop)
  }
  if (!canSoan.length) return null
  return (
    <section className="rounded-xl border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat p-5">
      <h2 className="font-bold">Văn bản sau cuộc họp</h2>
      <ul className="mt-3 divide-y divide-slate-100 phong-toi:divide-phong-vien">
        {canSoan.map((hop) => (
          <li
            key={hop.cuocHopId}
            className="flex flex-wrap items-center justify-between gap-3 py-3"
          >
            <div>
              <p className="font-semibold">{hop.tieuDe}</p>
              <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
                Kết thúc · {dinhDangNgayGio(hop.thoiGianKetThucThucTe)}
              </p>
            </div>
            <div className="flex gap-2">
              {['bien-ban', 'ket-luan'].map((tab) => (
                <button
                  type="button"
                  key={tab}
                  className="rounded-lg border border-slate-200 phong-toi:border-phong-vien px-3 py-2 text-sm font-semibold text-blue-900 phong-toi:text-phong-xanh hover:bg-blue-50 phong-toi:hover:bg-phong-mat-noi"
                  onClick={() => onSoanVanBan(hop.cuocHopId, tab)}
                >
                  {tab === 'bien-ban' ? 'Mở biên bản' : 'Mở kết luận'}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
