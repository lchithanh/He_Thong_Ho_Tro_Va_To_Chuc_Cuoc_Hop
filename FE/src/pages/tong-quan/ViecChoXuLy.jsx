import ViecVanBan from './ViecVanBan.jsx'
import { useState } from 'react'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import Clock from 'lucide-react/dist/esm/icons/clock.mjs'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'

export default function ViecChoXuLy({ token, onSoanVanBan, duLieuViec = {}, cacMucXuLy = [], onMoMuc, onMoDoiLich }) {
  const [xemTatCa, setXemTatCa] = useState(false)
  const coDoiLich = cacMucXuLy.includes('phan-hoi-doi-lich')
  const doiLich = coDoiLich ? duLieuViec['doi-lich-can-xu-ly'] : null
  const cacViec = [
    { id: 'loi-moi', ten: 'Lời mời họp cần phản hồi', ketQua: duLieuViec['loi-moi'] },
    { id: 'tham-gia-bieu-quyet', ten: 'Biểu quyết cần bỏ phiếu', ketQua: duLieuViec['bieu-quyet'] },
    { id: 'bau-chon', ten: 'Bầu chọn cần tham gia', ketQua: duLieuViec['bau-chon'] },
    { id: 'de-xuat', ten: 'Đề xuất mới chờ tiếp nhận', ketQua: duLieuViec['de-xuat'] },
    {
      id: 'ho-so-chuyen-cap',
      ten: 'Chờ bạn chuyển cấp',
      ketQua: duLieuViec['ho-so-chuyen-cap'],
    },
    {
      id: 'ho-so-ra-soat',
      ten: 'Chờ bạn tiếp nhận hoặc rà soát',
      ketQua: duLieuViec['ho-so-ra-soat'],
    },
    {
      id: 'ho-so-cho-duyet',
      tab: 'ke-hoach',
      ten: 'Kế hoạch chờ bạn duyệt',
      ketQua: duLieuViec['ke-hoach'],
    },
    {
      id: 'ho-so-cho-duyet',
      tab: 'bien-ban-duyet',
      ten: 'Biên bản chờ bạn duyệt',
      ketQua: duLieuViec['bien-ban-duyet'],
    },
    {
      id: 'ho-so-cho-duyet',
      tab: 'ket-luan',
      ten: 'Kết luận chờ bạn duyệt',
      ketQua: duLieuViec['ket-luan-duyet'],
    },
    {
      id: 'van-ban-cho-phat-hanh',
      tab: 'bien-ban-phat-hanh',
      ten: 'Biên bản chờ phát hành',
      ketQua: duLieuViec['bien-ban-phat-hanh'],
    },
    {
      id: 'van-ban-cho-phat-hanh',
      tab: 'ket-luan',
      ten: 'Kết luận chờ phát hành',
      ketQua: duLieuViec['ket-luan-phat-hanh'],
    },
    {
      id: 'phan-hoi-doi-lich',
      ten: 'Lịch mới cần bạn phản hồi',
      ketQua: duLieuViec['phan-hoi-doi-lich'],
    },
    {
      id: 'phan-hoi-ke-hoach',
      ten: 'Kế hoạch cần chỉnh sửa',
      ketQua: duLieuViec['phan-hoi-ke-hoach'],
    },
    {
      id: 'cuoc-hop-duoc-giao',
      ten: 'Cuộc họp cần chuẩn bị',
      ketQua: duLieuViec['cuoc-hop-duoc-giao'],
    },
  ]
  const mucXuLy = []
  const dangCho = []
  for (const viec of cacViec) {
    if (!cacMucXuLy.includes(viec.id)) continue
    mucXuLy.push(viec)
    const ketQua = viec.ketQua
    if (!ketQua || ketQua.loi || ketQua.hoSo?.length) dangCho.push(viec)
  }
  const hienThi = xemTatCa ? mucXuLy : dangCho

  if (!mucXuLy.length && !token) return null

  return (
    <section aria-label="Việc chờ bạn xử lý" className="em-dashboard-card">
      <div className="em-dashboard-card-head flex min-h-[54px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-[15px] py-[11px]">
        <h2 className="flex items-center gap-2">
          <Clock size={16} aria-hidden="true" /> Việc của tôi
        </h2>
        {dangCho.length < mucXuLy.length && (
          <button
            type="button"
            className="em-dashboard-link"
            aria-expanded={xemTatCa}
            onClick={() => setXemTatCa((v) => !v)}
          >
            {xemTatCa ? 'Chỉ việc đang chờ' : 'Tất cả đầu việc'}
          </button>
        )}
      </div>
      <ViecVanBan token={token} onMoMuc={onMoMuc} onSoanVanBan={onSoanVanBan} />
      {doiLich?.hoSo?.length > 0 && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-3">
          <h3 className="text-sm font-semibold text-amber-950">
            Cần xử lý dời lịch ({doiLich.hoSo.length})
          </h3>
          <ul className="mt-1 divide-y divide-amber-200">
            {doiLich.hoSo.map((muc) => (
              <li key={muc.lichHopId}>
                <button
                  type="button"
                  className="flex min-h-11 w-full flex-wrap items-center justify-between gap-x-3 py-2 text-left text-sm"
                  onClick={() => onMoDoiLich(muc.cuocHopId)}
                >
                  <span className="font-semibold text-blue-900">{muc.tieuDe}</span>
                  <span className="text-amber-950">
                    {muc.hanPhanHoi
                      ? `Hạn phản hồi: ${dinhDangNgayGio(muc.hanPhanHoi)}`
                      : 'Chưa có hạn phản hồi'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {coDoiLich && !doiLich && (
        <p role="status" className="px-4 py-2 text-xs text-slate-600">
          Đang kiểm tra yêu cầu dời lịch…
        </p>
      )}
      {doiLich?.loi && (
        <p role="status" className="px-4 py-2 text-sm text-amber-900">
          Chưa tải được danh sách dời lịch cần xử lý.
        </p>
      )}
      <ul className="divide-y divide-slate-100 px-4">
        {!hienThi.length && (!coDoiLich || doiLich?.hoSo?.length === 0) && (
          <li className="em-dashboard-empty px-[15px] pt-1.5 pb-[17px] text-[#526581]">
            Bạn đã xử lý hết công việc đang chờ.
          </li>
        )}
        {hienThi.map(({ id, tab, ten, ketQua }) => (
          <li key={id + ':' + (tab ?? '')} className="min-w-0">
            <button
              type="button"
              onClick={() => onMoMuc(id, true, tab)}
              className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md py-2 text-left text-sm hover:bg-blue-50"
            >
              <span className="font-semibold text-slate-800 phong-toi:text-phong-chu">
                {ten}
                {ketQua?.hoSo?.slice(0, 2).map((hoSo, i) => {
                  const tenHoSo = hoSo.tieuDeBieuQuyet ?? hoSo.tieuDe ?? hoSo.tieuDeCuocHop
                  return (
                    tenHoSo && (
                      <small key={i} className="block font-normal text-slate-500">
                        {tenHoSo}
                      </small>
                    )
                  )
                })}
                {ketQua?.hoSo?.length > 2 && (
                  <small className="block font-normal text-slate-500">
                    +{ketQua.hoSo.length - 2} việc khác
                  </small>
                )}
              </span>
              <span
                className={
                  ketQua?.loi
                    ? 'text-xs text-amber-800 phong-toi:text-phong-vang'
                    : 'em-view-badge ms-auto'
                }
              >
                {ketQua?.loi ? 'Chưa tải được' : (ketQua?.hoSo?.length ?? '…')}
              </span>
              <ChevronRight size={15} className="shrink-0 text-blue-700" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
