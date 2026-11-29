import { useEffect, useState } from 'react'
import Bell from 'lucide-react/dist/esm/icons/bell.mjs'
import { docPhanHoiJson, goiApi } from '../api/apiClient.js'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'
import { HopThoaiHoSo } from './GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_NUT_PHU } from './giaoDienPhongHop.js'

const URL_HOP_THU = '/api/hop-thu'

export default function HopThongBao({ token, nhomId, onMoLienQuan }) {
  const phien = useDongBoDuLieu()
  const [mo, setMo] = useState(false)
  const [trang, setTrang] = useState(0)
  const [hopThu, setHopThu] = useState(null)
  const [loi, setLoi] = useState('')
  const [dangLuu, setDangLuu] = useState(false)
  const [dangXem, setDangXem] = useState(null)
  const locNhom = nhomId == null ? '' : '&nhomId=' + nhomId
  const tieuDe = nhomId == null ? 'Thông báo' : 'Thông báo nhóm'

  useEffect(() => {
    const controller = new AbortController()
    goiApi(URL_HOP_THU + '?trang=' + trang + locNhom, { token, signal: controller.signal })
      .then((response) => docPhanHoiJson(response, 'Không tải được thông báo.'))
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setHopThu(duLieu)
        setLoi('')
      })
      .catch((error) => { if (!controller.signal.aborted) setLoi(error.message) })
    return () => controller.abort()
  }, [token, trang, phien, locNhom])

  async function doc(id) {
    setDangLuu(true)
    setLoi('')
    try {
      const url = id == null ? URL_HOP_THU : URL_HOP_THU + '/' + id
      await docPhanHoiJson(await goiApi(url + '/da-doc' + (id == null && nhomId != null ? '?nhomId=' + nhomId : ''), { token, method: 'PUT' }), 'Không cập nhật được thông báo.')
      return true
    } catch (error) {
      setLoi(error.message)
      return false
    } finally {
      setDangLuu(false)
    }
  }

  const coDich = (muc) => onMoLienQuan && (muc.nhomId != null || muc.cuocHopId != null || muc.loai?.startsWith('NHOM_'))
  function denTrang(muc) {
    if (!muc.daDoc) void doc(muc.id)
    setMo(false)
    onMoLienQuan(muc)
  }

  const chuaDoc = hopThu?.chuaDoc ?? 0
  return <>
    <button type="button" className={LOP_NUT_PHU + ' relative'} onClick={() => { setDangXem(null); setMo(true) }}
      aria-label={chuaDoc ? `Thông báo, ${chuaDoc} chưa đọc` : 'Thông báo'} title={tieuDe}>
      <Bell size={17} aria-hidden="true" />{nhomId != null && <span>{tieuDe}</span>}
      {chuaDoc > 0 && <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 rounded-full bg-rose-700 px-1.5 text-xs text-white">
        {chuaDoc > 99 ? '99+' : chuaDoc}
      </span>}
    </button>
    {mo && <HopThoaiHoSo tieuDe={tieuDe} Icon={Bell} dangLuu={dangLuu} onDong={() => setMo(false)}>
      <div className="space-y-3 text-sm">
        <div className="flex justify-end">
          <button type="button" className={LOP_NUT_PHU} disabled={dangLuu} onClick={() => setMo(false)}>Đóng</button>
        </div>
        {loi && <p role="alert" className="text-rose-700 phong-toi:text-phong-do">{loi}</p>}
        {!hopThu && !loi && <p role="status">Đang tải thông báo…</p>}
        {dangXem ? (
          <article className="space-y-3 rounded-xl border p-4">
            <button type="button" className={LOP_NUT_PHU} disabled={dangLuu} onClick={() => setDangXem(null)}>Về danh sách</button>
            <h3 className="font-semibold">{dangXem.tieuDe}</h3>
            <p className={LOP_CHU_PHU}>{dinhDangNgayGio(dangXem.ngayTao)}</p>
            <p className="whitespace-pre-wrap wrap-anywhere">{dangXem.noiDung}</p>
            {coDich(dangXem) && (
              <button type="button" className={LOP_NUT_PHU} disabled={dangLuu} onClick={() => denTrang(dangXem)}>
                Đến trang liên quan
              </button>
            )}
          </article>
        ) : hopThu && <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{chuaDoc} chưa đọc</span>
            <button type="button" className={LOP_NUT_PHU} disabled={dangLuu || !chuaDoc} onClick={() => doc()}>
              Đánh dấu tất cả đã đọc
            </button>
          </div>
          {!hopThu.danhSach.length && <p className={LOP_CHU_PHU}>Chưa có thông báo.</p>}
          <ul className="space-y-2">
            {hopThu.danhSach.map((muc) => <li key={muc.id} className="rounded-lg border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <button type="button" className="min-w-0 text-left font-semibold hover:underline"
                  disabled={dangLuu} onClick={() => {
                    setDangXem(muc)
                    if (!muc.daDoc) void doc(muc.id).then((daDoc) => {
                      if (daDoc) setDangXem((hienTai) => hienTai?.id === muc.id ? { ...hienTai, daDoc: true } : hienTai)
                    })
                  }}>
                  {!muc.daDoc && <span className="mr-2 text-blue-700" aria-label="Chưa đọc">●</span>}
                  {muc.tieuDe}
                </button>
                {!muc.daDoc && <button type="button" className={LOP_NUT_PHU} disabled={dangLuu} onClick={() => doc(muc.id)}>
                  Đánh dấu đã đọc<span className="sr-only"> {muc.tieuDe}</span>
                </button>}
              </div>
              <p className="mt-1 line-clamp-2 wrap-anywhere">{muc.noiDung}</p>
              {coDich(muc) && <button type="button" className="py-1 text-sm font-semibold text-blue-800 underline phong-toi:text-phong-xanh"
                disabled={dangLuu} onClick={() => denTrang(muc)}>Đến trang liên quan</button>}
              <p className={LOP_CHU_PHU}>{dinhDangNgayGio(muc.ngayTao)}</p>
            </li>)}
          </ul>
          {(trang > 0 || hopThu.conTrang) && <div className="flex items-center justify-between gap-2">
            <button type="button" className={LOP_NUT_PHU} disabled={trang === 0} onClick={() => setTrang(trang - 1)}>Trang trước</button>
            <span>Trang {trang + 1}</span>
            <button type="button" className={LOP_NUT_PHU} disabled={!hopThu.conTrang} onClick={() => setTrang(trang + 1)}>Trang sau</button>
          </div>}
        </>}
      </div>
    </HopThoaiHoSo>}
  </>
}
