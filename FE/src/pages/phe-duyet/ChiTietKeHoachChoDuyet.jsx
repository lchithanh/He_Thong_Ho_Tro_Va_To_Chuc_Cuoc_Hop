import { useEffect, useRef, useState } from 'react'
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.mjs'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { LOP_NUT_PHU } from '../../components/giaoDienPhongHop.js'
import LichCuaHoSo from '../lich-hop/LichCuaHoSo.jsx'
import HoSoDaTrinh from '../ho-so/HoSoDaTrinh.jsx'
import TienDoCuocHop from '../ho-so/TienDoCuocHop.jsx'
import LichSuKeHoach from '../ke-hoach/LichSuKeHoach.jsx'

export default function ChiTietKeHoachChoDuyet({ keHoach, token, onDong, onDaXuLy }) {
  const [dangXuLy, setDangXuLy] = useState(false)
  const [mucBoSung, setMucBoSung] = useState(null)
  const tieuDe = useRef(null)
  const { cuocHopId, yeuCauPheDuyetId } = keHoach
  const cap = {
    TRUONG_PHONG: ['CHO_TRUONG_PHONG', 'trưởng phòng'],
    TRUONG_NHOM: ['CHO_TRUONG_NHOM', 'Tổ trưởng'],
    LANH_DAO: ['CHO_LANH_DAO', 'lãnh đạo'],
  }[keHoach.capPheDuyet]

  useEffect(() => {
    tieuDe.current?.focus()
  }, [])

  return (
    <section className="space-y-4" aria-labelledby="ten-ho-so-duyet">
      <button
        type="button"
        onClick={onDong}
        disabled={dangXuLy}
        className={LOP_NUT_PHU + ' bg-white'}
      >
        <ArrowLeft size={16} aria-hidden="true" /> Về danh sách chờ duyệt
      </button>
      <header className="em-approval-detail space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 phong-toi:bg-phong-mat phong-toi:border-phong-vien">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-600 phong-toi:text-phong-chu-phu">
            Duyệt kế hoạch và lịch
          </p>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang">
            Chờ bạn duyệt
          </span>
        </div>
        <h2
          id="ten-ho-so-duyet"
          ref={tieuDe}
          tabIndex={-1}
          className="wrap-anywhere text-xl font-bold sm:text-2xl"
        >
          {keHoach.tieuDe}
        </h2>
        <dl className="em-approval-detail-facts">
          {cap && (
            <div>
              <dt>Cấp phê duyệt</dt>
              <dd className="capitalize">{cap[1]}</dd>
            </div>
          )}
          {keHoach.thoiGianTrinh && (
            <div>
              <dt>Thời gian trình</dt>
              <dd>{dinhDangNgayGio(keHoach.thoiGianTrinh)}</dd>
            </div>
          )}
          {keHoach.thoiGianBatDau && (
            <div>
              <dt>Lịch gửi duyệt</dt>
              <dd>
                {dinhDangNgayGio(keHoach.thoiGianBatDau)}
                {keHoach.thoiGianKetThuc && ` – ${dinhDangNgayGio(keHoach.thoiGianKetThuc)}`}
              </dd>
            </div>
          )}
        </dl>
      </header>
      <TienDoCuocHop
        chiTiet={{
          trangThai: 'DANG_CHUAN_BI',
          buocXuLyHienTai: cap?.[0],
        }}
        viecTiepTheo={cap ? `Kế hoạch đang chờ ${cap[1]} xử lý.` : 'Kế hoạch đang chờ bạn xử lý.'}
      />
      <HoSoDaTrinh
        yeuCauId={yeuCauPheDuyetId}
        token={token}
        yeuCauDuyet={keHoach}
        onDangXuLy={setDangXuLy}
        onDaXuLy={onDaXuLy}
      />
      <div className="flex flex-wrap gap-2">
        {[
          ['lich-su', 'Xem lịch sử trình duyệt'],
          ['lich', 'Xem các lịch của cuộc họp'],
        ].map(([id, ten]) => (
          <button
            key={id}
            type="button"
            className={LOP_NUT_PHU + ' bg-white'}
            aria-expanded={mucBoSung === id}
            onClick={() => setMucBoSung((muc) => (muc === id ? null : id))}
          >
            {ten}
          </button>
        ))}
      </div>
      {mucBoSung === 'lich-su' && <LichSuKeHoach cuocHopId={cuocHopId} token={token} />}
      {mucBoSung === 'lich' && <LichCuaHoSo cuocHopId={cuocHopId} token={token} />}
    </section>
  )
}
