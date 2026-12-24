import NutBam from '../../components/giao-dien/NutBam.jsx'
import DieuHuongDoiLich from './DieuHuongDoiLich.jsx'
import ChotLichNhanh from '../../components/ChotLichNhanh.jsx'
import { xepDoiLich } from '../../utils/uuTienDoiLich.js'
import { useEffect, useState } from 'react'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { LocHoSo, NhanHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import { khopTuKhoa, LOP_NUT_PHU, LOP_THE } from '../../components/giaoDienPhongHop.js'
import { layLoiMoiDoiLich, layNhatKyDoiLich, phanHoiDoiLich } from '../../api/nghiepVuCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { khopPhanHoi } from '../../utils/trangThaiLichMoi.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'

const KET_QUA = {
  DA_CHOT: ['Đã chốt lịch mới', 'luc'],
  GIU_LICH_CU: ['Đã giữ lịch cũ', 'vang'],
  CAN_DE_XUAT_LAI: ['Cần đề xuất lại lịch', 'do'],
  DA_HUY: ['Cuộc họp đã hủy', 'do'],
  LICH_DA_HUY: ['Lịch đã bị hủy', 'do'],
}
const LOC_PHAN_HOI = [
  ['', 'Tất cả'],
  ['cho', 'Cần phản hồi'],
  ['nam-thong-tin', 'Chỉ nắm thông tin'],
  ['dong-y', 'Đã đồng ý'],
  ['tu-choi', 'Không đồng ý'],
  ['het-han', 'Hết hạn'],
]
const LOC_NHAT_KY = [['', 'Tất cả'], ...Object.entries(KET_QUA).map(([ma, [ten]]) => [ma, ten])]

function SoSanhLich({ muc }) {
  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      {[
        [
          muc.ketQua === 'GIU_LICH_CU' ? 'Lịch cũ được giữ' : 'Lịch cũ',
          muc.batDauCu,
          muc.ketThucCu,
          muc.tenPhongCu,
          'slate',
        ],
        [
          muc.ketQua === 'DA_CHOT' ? 'Lịch mới đã chốt' : 'Lịch đề xuất',
          muc.batDauMoi,
          muc.ketThucMoi,
          muc.tenPhongMoi,
          'blue',
        ],
      ].map(([ten, batDau, ketThuc, phong, mau]) => (
        <div
          key={ten}
          className={`rounded-xl border p-3 ${
            mau === 'blue'
              ? 'border-blue-200 bg-blue-50 phong-toi:border-phong-vien-xanh phong-toi:bg-phong-nhan-xanh'
              : 'border-slate-200 bg-slate-50 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi'
          }`}
        >
          <dt className="font-semibold">{ten}</dt>
          <dd className="mt-1 tabular-nums">
            {dinhDangNgayGio(batDau)} – {dinhDangNgayGio(ketThuc)}
            {phong && <span className="mt-1 block">{phong}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default function PhanHoiDoiLich({
  token,
  hienTrangTrong = false,
  tuViecChoXuLy = false,
  dichThongBao,
  doiLichCanXuLy = [],
  onMoDoiLich,
}) {
  const phien = useDongBoDuLieu()
  const [duLieu, setDuLieu] = useState({})
  const [loiGui, setLoiGui] = useState('')
  const [dangGui, setDangGui] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState(tuViecChoXuLy ? 'cho' : '')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [muc, setMuc] = useState(dichThongBao?.nhatKy ? 'nhat-ky' : 'phan-hoi')
  const [hoSoId, setHoSoId] = useState(dichThongBao?.cuocHopId ?? null)
  const [lanTai, setLanTai] = useState(0)
  const laNhatKy = muc === 'nhat-ky'

  useEffect(() => {
    const controller = new AbortController()
    const cacMuc = [
      ['phan-hoi', layLoiMoiDoiLich],
      ...(hienTrangTrong ? [['nhat-ky', layNhatKyDoiLich]] : []),
    ]
    for (const [id, api] of cacMuc) {
      api(token, controller.signal)
        .then((ds) => {
          if (!controller.signal.aborted) setDuLieu((cu) => ({ ...cu, [id]: { ds } }))
        })
        .catch((error) => {
          if (!controller.signal.aborted)
            setDuLieu((cu) => ({ ...cu, [id]: { loi: error.message } }))
        })
    }
    return () => controller.abort()
  }, [token, phien, hienTrangTrong, lanTai])

  async function gui(id, dongY) {
    const loiMoi = duLieu['phan-hoi']?.ds?.find((dong) => dong.lichHopId === id)
    if (dangGui != null || !loiMoi?.conHan || loiMoi.batBuoc === false) return
    setDangGui(id)
    setLoiGui('')
    try {
      await phanHoiDoiLich(id, dongY, token)
      setDuLieu((cu) => ({
        ...cu,
        'phan-hoi': {
          ds: (cu['phan-hoi']?.ds ?? []).map((dong) =>
            dong.lichHopId === id ? { ...dong, dongY } : dong,
          ),
        },
      }))
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(null)
    }
  }

  const { ds, loi } = duLieu[muc] ?? {}
  const canPhanHoi = duLieu['phan-hoi']?.ds?.filter((dong) => khopPhanHoi(dong, 'cho')).length
  const chiThongBao = duLieu['phan-hoi']?.ds?.filter((dong) => dong.batBuoc === false).length
  const khopLoc = (dong, loc) => (laNhatKy ? !loc || dong.ketQua === loc : khopPhanHoi(dong, loc))
  const locNen = ds?.filter(
    (dong) =>
      (hoSoId == null || String(dong.cuocHopId) === String(hoSoId)) &&
      khopTuKhoa(dong.tieuDe, tuKhoa) &&
      khopKhoangNgay(laNhatKy ? dong.thoiDiemXuLy : dong.batDauMoi, khoangNgay),
  )
  const daLoc = locNen?.filter((dong) => khopLoc(dong, boLoc))
  if (!laNhatKy) daLoc?.sort(xepDoiLich)
  if (!hienTrangTrong && !ds?.length && !loi) return null
  return (
    <section className={LOP_THE + ' space-y-4'}>
      <TieuDeHoSo
        Icon={CalendarDays}
        cap="h2"
        phu="Theo dõi đề xuất thay đổi lịch và phản hồi khi được yêu cầu."
      >
        Dời lịch họp
      </TieuDeHoSo>
      {!laNhatKy && ds && (
        <div className="em-reschedule-summary">
          <div>
            <span>Cần bạn phản hồi</span>
            <strong>{canPhanHoi ?? 0}</strong>
          </div>
          <div>
            <span>Chỉ nắm bắt thông tin</span>
            <strong>{chiThongBao ?? 0}</strong>
          </div>
        </div>
      )}
      {hienTrangTrong && (
        <DieuHuongDoiLich
          canPhanHoi={canPhanHoi}
          duLieu={duLieu}
          muc={muc}
          setMuc={setMuc}
          setBoLoc={setBoLoc}
          setHoSoId={setHoSoId}
          setKhoangNgay={setKhoangNgay}
          setLoiGui={setLoiGui}
        />
      )}
      {!laNhatKy && <ChotLichNhanh token={token} danhSach={doiLichCanXuLy} onMo={onMoDoiLich} />}
      {hoSoId != null && (
        <NutBam type="button" kieu="phu" onClick={() => setHoSoId(null)}>
          Xem tất cả cuộc họp của tôi
        </NutBam>
      )}
      {(loi || loiGui) && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-2 text-sm text-rose-800 phong-toi:text-phong-do"
        >
          {loi || loiGui}
          <NutBam
            type="button"
            kieu="phu"
            onClick={() => {
              setLoiGui('')
              setLanTai((lan) => lan + 1)
            }}
          >
            Tải lại
          </NutBam>
        </div>
      )}
      {!ds && !loi && <p role="status">Đang tải dữ liệu dời lịch…</p>}
      {ds && (
        <>
          <LocHoSo
            tuKhoa={tuKhoa}
            onTuKhoa={setTuKhoa}
            nhanTim="Tìm tên cuộc họp"
            boLoc={boLoc}
            onBoLoc={setBoLoc}
            cacMuc={(laNhatKy ? LOC_NHAT_KY : LOC_PHAN_HOI).map(([ma, ten]) => [
              ma,
              ten,
              locNen.filter((dong) => khopLoc(dong, ma)).length,
            ])}
            khoangNgay={khoangNgay}
            onKhoangNgay={setKhoangNgay}
            tenKhoangNgay={laNhatKy ? 'Ngày xử lý' : 'Ngày họp mới'}
          />
          {!daLoc.length && (
            <div className="rounded-xl border border-dashed border-slate-300 p-4 text-sm phong-toi:border-phong-vien">
              <p>
                {ds.length
                  ? 'Không tìm thấy yêu cầu phù hợp.'
                  : laNhatKy
                    ? 'Chưa có kết quả dời lịch.'
                    : 'Hiện chưa có đề xuất dời lịch đang chờ.'}
              </p>
              {!laNhatKy &&
                hoSoId != null &&
                duLieu['nhat-ky']?.ds?.some(
                  (dong) => String(dong.cuocHopId) === String(hoSoId),
                ) && (
                  <button
                    type="button"
                    className={LOP_NUT_PHU + ' mt-2'}
                    onClick={() => {
                      setMuc('nhat-ky')
                      setBoLoc('')
                      setKhoangNgay({})
                    }}
                  >
                    Xem kết quả dời lịch của cuộc họp này
                  </button>
                )}
            </div>
          )}
          <PhanTrangCuocHop
            key={JSON.stringify([muc, tuKhoa, boLoc, khoangNgay, hoSoId])}
            danhSach={daLoc}
          >
            {(trang) =>
              trang.map((dong) => {
                const chiNamThongTin = dong.batBuoc === false
                const [nhan, mau] = laNhatKy
                  ? (KET_QUA[dong.ketQua] ?? ['Đã xử lý', 'xanh'])
                  : chiNamThongTin
                    ? ['Chờ quyết định lịch', 'xanh']
                    : dong.dongY != null
                      ? dong.dongY
                        ? ['Bạn đã đồng ý', 'luc']
                        : ['Bạn không đồng ý', 'do']
                      : !dong.conHan
                        ? ['Hết hạn phản hồi', 'vang']
                        : ['Chưa phản hồi', 'vang']
                return (
                  <article
                    key={dong.lichHopId}
                    className="em-flow-card em-invitation em-schedule-response space-y-3"
                  >
                    <header className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold wrap-anywhere">{dong.tieuDe}</h3>
                      <div className="flex flex-wrap gap-2">
                        {dong.batBuoc != null && (
                          <NhanHoSo mau={chiNamThongTin ? 'xanh' : 'vang'}>
                            {chiNamThongTin
                              ? 'Chỉ nắm bắt thông tin'
                              : dong.laChuTri
                                ? 'Chủ trì · Cần phản hồi'
                                : 'Bắt buộc phản hồi'}
                          </NhanHoSo>
                        )}
                        <NhanHoSo mau={mau}>{nhan}</NhanHoSo>
                      </div>
                    </header>
                    <SoSanhLich muc={dong} />
                    <aside>
                      {laNhatKy ? (
                        <>
                          <p className="text-sm">
                            {[dinhDangNgayGio(dong.thoiDiemXuLy), dong.nguoiXuLy]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                          {dong.ghiChu && (
                            <p className="whitespace-pre-wrap wrap-anywhere text-sm">
                              {dong.ghiChu}
                            </p>
                          )}
                        </>
                      ) : (
                        <>
                          {dong.lyDo && (
                            <p className="whitespace-pre-wrap wrap-anywhere text-sm">
                              <strong>Lý do dời lịch</strong> · {dong.lyDo}
                            </p>
                          )}
                          {chiNamThongTin ? (
                            <p className="em-reschedule-info">
                              Bạn chỉ nhận thông tin, không cần đồng ý hoặc từ chối. Vui lòng kiểm
                              tra tình trạng lịch cũ và theo dõi thông báo chốt lịch hoặc yêu cầu đề
                              xuất lại.
                            </p>
                          ) : (
                            <p className="em-reschedule-required">
                              {dong.hanPhanHoi
                                ? 'Hạn phản hồi: ' + dinhDangNgayGio(dong.hanPhanHoi)
                                : 'Bạn thuộc nhóm bắt buộc phản hồi.'}
                            </p>
                          )}
                          {!chiNamThongTin && dong.conHan && (
                            <div className="flex flex-wrap gap-2">
                              <NutBam
                                type="button"
                                kieu="chinh"
                                disabled={dangGui != null || dong.dongY === true}
                                onClick={() => gui(dong.lichHopId, true)}
                              >
                                Đồng ý lịch mới
                              </NutBam>
                              <NutBam
                                type="button"
                                kieu="nguyHiem"
                                disabled={dangGui != null || dong.dongY === false}
                                onClick={() => gui(dong.lichHopId, false)}
                              >
                                Không đồng ý
                              </NutBam>
                            </div>
                          )}
                        </>
                      )}
                    </aside>
                  </article>
                )
              })
            }
          </PhanTrangCuocHop>
        </>
      )}
    </section>
  )
}
