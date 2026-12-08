import Feedback from '../../components/ui/Feedback.jsx'
import { useEffect, useState } from 'react'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { LocHoSo, NhanHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import { khopTuKhoa, LOP_NUT_CHINH, LOP_NUT_PHU, LOP_NUT_XOA, LOP_THE } from '../../components/giaoDienPhongHop.js'
import { layLoiMoiDoiLich, layNhatKyDoiLich, phanHoiDoiLich } from '../../services/lich-hop/doiLichService.js'
import { useDongBoDuLieu } from '../../hooks/useDongBoDuLieu.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'

const KET_QUA = {
  DA_CHOT: ['Đã chốt lịch mới', 'luc'],
  GIU_LICH_CU: ['Đã giữ lịch cũ', 'vang'],
  DA_HUY: ['Cuộc họp đã hủy', 'do'],
}
const LOC_PHAN_HOI = [['', 'Tất cả'], ['cho', 'Chưa phản hồi'], ['dong-y', 'Đã đồng ý'], ['tu-choi', 'Không đồng ý'], ['het-han', 'Hết hạn']]
const LOC_NHAT_KY = [['', 'Tất cả'], ...Object.entries(KET_QUA).map(([ma, [ten]]) => [ma, ten])]

function khopPhanHoi(muc, loc) {
  if (loc === 'het-han') return !muc.conHan
  if (loc === 'cho') return muc.conHan && muc.dongY == null
  return !loc || muc.dongY === (loc === 'dong-y')
}

function SoSanhLich({ muc }) {
  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      {[
        [muc.ketQua === 'GIU_LICH_CU' ? 'Lịch cũ được giữ' : 'Lịch cũ', muc.batDauCu, muc.ketThucCu, muc.tenPhongCu, 'slate'],
        [muc.ketQua === 'DA_CHOT' ? 'Lịch mới đã chốt' : 'Lịch đề xuất', muc.batDauMoi, muc.ketThucMoi, muc.tenPhongMoi, 'blue'],
      ].map(([ten, batDau, ketThuc, phong, mau]) => (
        <div key={ten} className={`rounded-xl border p-3 ${mau === 'blue'
          ? 'border-blue-200 bg-blue-50 phong-toi:border-phong-vien-xanh phong-toi:bg-phong-nhan-xanh'
          : 'border-slate-200 bg-slate-50 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi'}`}>
          <dt className="font-semibold">{ten}</dt>
          <dd className="mt-1 tabular-nums">{dinhDangNgayGio(batDau)} – {dinhDangNgayGio(ketThuc)}
            {phong && <span className="mt-1 block">{phong}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default function PhanHoiDoiLich({ token, hienTrangTrong = false, tuViecChoXuLy = false, dichThongBao, doiLichCanXuLy = [], onMoDoiLich }) {
  const phien = useDongBoDuLieu()
  const [duLieu, setDuLieu] = useState({})
  const [loiGui, setLoiGui] = useState('')
  const [thongBaoGui, setThongBaoGui] = useState('')
  const [dangGui, setDangGui] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState(tuViecChoXuLy ? 'cho' : '')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [muc, setMuc] = useState(dichThongBao?.nhatKy ? 'nhat-ky' : 'phan-hoi')
  const [hoSoId, setHoSoId] = useState(dichThongBao?.nhatKy ? dichThongBao.cuocHopId : null)
  const [lanTai, setLanTai] = useState(0)
  const laNhatKy = muc === 'nhat-ky'

  useEffect(() => {
    const controller = new AbortController()
    const cacMuc = [['phan-hoi', layLoiMoiDoiLich], ...(hienTrangTrong ? [['nhat-ky', layNhatKyDoiLich]] : [])]
    for (const [id, api] of cacMuc) {
      api(token, controller.signal)
        .then((ds) => { if (!controller.signal.aborted) setDuLieu((cu) => ({ ...cu, [id]: { ds } })) })
        .catch((error) => { if (!controller.signal.aborted) setDuLieu((cu) => ({ ...cu, [id]: { loi: error.message } })) })
    }
    return () => controller.abort()
  }, [token, phien, hienTrangTrong, lanTai])

  async function gui(id, dongY) {
    setDangGui(id)
    setLoiGui('')
    setThongBaoGui('')
    try {
      await phanHoiDoiLich(id, dongY, token)
      setDuLieu((cu) => ({ ...cu, 'phan-hoi': { ds: (cu['phan-hoi']?.ds ?? []).map((dong) =>
        dong.lichHopId === id ? { ...dong, dongY } : dong) } }))
      const conCho = duLieu['phan-hoi']?.ds?.some(dong => dong.lichHopId !== id && khopPhanHoi(dong, 'cho'))
      setBoLoc(conCho ? 'cho' : dongY ? 'dong-y' : 'tu-choi')
      setThongBaoGui('Đã gửi phản hồi. Chờ người có thẩm quyền chốt lịch họp.')
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(null)
    }
  }

  const { ds, loi } = duLieu[muc] ?? {}
  const canPhanHoi = duLieu['phan-hoi']?.ds?.filter((dong) => khopPhanHoi(dong, 'cho')).length
  const khopLoc = (dong, loc) => laNhatKy ? !loc || dong.ketQua === loc : khopPhanHoi(dong, loc)
  const locNen = ds?.filter((dong) => (hoSoId == null || dong.cuocHopId === hoSoId)
    && khopTuKhoa(dong.tieuDe, tuKhoa) && khopKhoangNgay(laNhatKy ? dong.thoiDiemXuLy : dong.batDauMoi, khoangNgay))
  const daLoc = locNen?.filter((dong) => khopLoc(dong, boLoc))
  if (!hienTrangTrong && !ds?.length && !loi) return null
  return (
    <section className={LOP_THE + ' space-y-4'}>
      <TieuDeHoSo Icon={CalendarDays} cap="h2">Phản hồi dời lịch</TieuDeHoSo>
      <Feedback variant="success">{thongBaoGui}</Feedback>
      {hienTrangTrong && <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 phong-toi:border-phong-vien" aria-label="Dời lịch">
        {[
          ['phan-hoi', 'Phản hồi', canPhanHoi],
          ['nhat-ky', 'Nhật ký dời lịch', duLieu['nhat-ky']?.ds?.length],
        ].map(([id, ten, so]) => (
          <button key={id} type="button" aria-pressed={id === muc} className={id === muc ? LOP_NUT_CHINH : LOP_NUT_PHU}
            onClick={() => { setMuc(id); setBoLoc(''); setHoSoId(null); setKhoangNgay({}); setLoiGui('') }}>
            {ten}{so != null && <span className="rounded-full bg-slate-100 px-2 text-slate-800 tabular-nums">{so}</span>}
          </button>
        ))}
      </nav>}
      {!laNhatKy && onMoDoiLich && doiLichCanXuLy.length > 0 && (
        <section className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 phong-toi:border-phong-vien-vang phong-toi:bg-phong-nhan-vang">
          <h3 className="font-semibold">Cần xử lý dời lịch ({doiLichCanXuLy.length})</h3>
          <ul className="divide-y divide-amber-200 phong-toi:divide-phong-vien">
            {doiLichCanXuLy.map((dong) => <li key={dong.lichHopId} className="py-1.5">
              <button type="button" onClick={() => onMoDoiLich(dong.cuocHopId)}
                className="flex w-full justify-between gap-2 rounded py-1 text-left text-sm hover:underline">
                <strong>{dong.tieuDe}</strong><span>Hết hạn {dinhDangNgayGio(dong.hanPhanHoi)}</span>
              </button>
            </li>)}
          </ul>
        </section>
      )}
      {hoSoId != null && <button type="button" className={LOP_NUT_PHU} onClick={() => setHoSoId(null)}>Xem nhật ký mọi cuộc họp của tôi</button>}
      {(loi || loiGui) && <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-rose-800 phong-toi:text-phong-do">
        {loi || loiGui}<button type="button" className={LOP_NUT_PHU} onClick={() => { setLoiGui(''); setLanTai((lan) => lan + 1) }}>Tải lại</button>
      </div>}
      {!ds && !loi && <p role="status">Đang tải dữ liệu dời lịch…</p>}
      {ds && <>
        <LocHoSo tuKhoa={tuKhoa} onTuKhoa={setTuKhoa} nhanTim="Tìm tên cuộc họp" boLoc={boLoc} onBoLoc={setBoLoc}
          cacMuc={(laNhatKy ? LOC_NHAT_KY : LOC_PHAN_HOI).map(([ma, ten]) => [ma, ten, locNen.filter((dong) => khopLoc(dong, ma)).length])}
          khoangNgay={khoangNgay} onKhoangNgay={setKhoangNgay} tenKhoangNgay={laNhatKy ? 'Ngày xử lý' : 'Ngày họp mới'} />
        {!daLoc.length && <p>{ds.length ? 'Không tìm thấy yêu cầu phù hợp.' : laNhatKy ? 'Chưa có kết quả dời lịch.' : 'Hiện chưa có lịch mới cần phản hồi.'}</p>}
        <PhanTrangCuocHop key={JSON.stringify([muc, tuKhoa, boLoc, khoangNgay, hoSoId])} danhSach={daLoc}>
          {(trang) => trang.map((dong) => {
            const [nhan, mau] = laNhatKy ? KET_QUA[dong.ketQua] ?? ['Đã xử lý', 'xanh']
              : !dong.conHan ? ['Hết hạn phản hồi', 'vang']
                : dong.dongY == null ? ['Chưa phản hồi', 'vang']
                  : dong.dongY ? ['Bạn đã đồng ý', 'luc'] : ['Bạn không đồng ý', 'do']
            return <article key={dong.lichHopId} className="em-flow-card em-invitation space-y-3">
              <header className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">{dong.tieuDe}</h3><NhanHoSo mau={mau}>{nhan}</NhanHoSo>
              </header>
              <SoSanhLich muc={dong} />
              {laNhatKy ? <>
                <p className="text-sm">{[dinhDangNgayGio(dong.thoiDiemXuLy), dong.nguoiXuLy].filter(Boolean).join(' · ')}</p>
                {dong.ghiChu && <p className="whitespace-pre-wrap wrap-anywhere text-sm">{dong.ghiChu}</p>}
              </> : <>
                {dong.lyDo && <p className="whitespace-pre-wrap wrap-anywhere text-sm"><strong>Lý do dời lịch</strong> · {dong.lyDo}</p>}
                {dong.hanPhanHoi && <p className="text-sm font-medium">Hạn phản hồi {dinhDangNgayGio(dong.hanPhanHoi)}</p>}
                {dong.conHan && <div className="flex flex-wrap gap-2">
                  <button type="button" className={LOP_NUT_CHINH} disabled={dangGui != null || dong.dongY === true}
                    onClick={() => gui(dong.lichHopId, true)}>Đồng ý lịch mới</button>
                  <button type="button" className={LOP_NUT_XOA} disabled={dangGui != null || dong.dongY === false}
                    onClick={() => gui(dong.lichHopId, false)}>Không đồng ý</button>
                </div>}
              </>}
            </article>
          })}
        </PhanTrangCuocHop>
      </>}
    </section>
  )
}
