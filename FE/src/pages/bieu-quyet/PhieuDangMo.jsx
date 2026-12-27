import NutBam from '../../components/giao-dien/NutBam.jsx'
import { useEffect, useState } from 'react'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_NOI } from '../../components/giaoDienPhongHop.js'
import FormBoPhieu from '../../components/FormBoPhieu.jsx'
import { layChiTietBieuQuyet } from '../../api/bieuQuyetApi.js'

function DongHo({ ketThuc, onHetHan }) {
  const [moc, setMoc] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setMoc(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const conLai = Math.max(0, Math.ceil((Date.parse(ketThuc) - moc) / 1000))
  useEffect(() => {
    if (conLai === 0) onHetHan()
  }, [conLai, onHetHan])
  if (!Number.isFinite(conLai)) return null
  const phut = String(Math.floor(conLai / 60)).padStart(2, '0')
  const giay = String(conLai % 60).padStart(2, '0')
  return (
    <p className="my-2 text-3xl font-bold tabular-nums text-blue-950 phong-toi:text-phong-xanh">
      {phut}:{giay}
    </p>
  )
}

function PhieuDangMo({ token, muc, onDaGui }) {
  const [chiTiet, setChiTiet] = useState(null)
  const [loi, setLoi] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [hetHan, setHetHan] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    layChiTietBieuQuyet(muc.cuocHopId, muc.bieuQuyetId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setChiTiet(duLieu)
          setLoi('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [muc.cuocHopId, muc.bieuQuyetId, token, lanTai])

  const luaChon = chiTiet?.luaChon ?? chiTiet?.danhSachLuaChon
  const daBoPhieu = muc.daBoPhieu
  const tongCuTri = muc.soCuTri > 0 ? muc.soCuTri : null
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(14rem,1fr)]">
      <section aria-label="Phiếu biểu quyết" className="min-w-0 space-y-2">
        <h5 className="font-bold">Phiếu biểu quyết</h5>
        {daBoPhieu && !muc.choPhepSuaPhieu ? (
          <p role="status">
            <NhanHoSo mau="luc">Phiếu của bạn: Đã gửi</NhanHoSo>
          </p>
        ) : hetHan ? (
          <p role="status">Đã hết thời gian nhận phiếu.</p>
        ) : loi ? (
          <div role="alert" className="space-y-2 text-sm text-rose-800 phong-toi:text-phong-do">
            <p>{loi}</p>
            <NutBam type="button" kieu="phu" onClick={() => setLanTai((lan) => lan + 1)}>
              Tải lại phương án
            </NutBam>
          </div>
        ) : chiTiet ? (
          luaChon?.length > 0 ? (
            <FormBoPhieu
              cuocHopId={muc.cuocHopId}
              chiTiet={chiTiet}
              luaChon={luaChon}
              token={token}
              hienTieuDe={false}
              onDaGui={onDaGui}
              suaPhieu={daBoPhieu}
            />
          ) : (
            <p role="alert">Không tải được các phương án bỏ phiếu.</p>
          )
        ) : (
          <p role="status">Đang tải phương án…</p>
        )}
      </section>
      <aside className={LOP_NOI + ' self-start'}>
        <h5 className="font-bold">Tiến độ biểu quyết</h5>
        <p className={LOP_CHU_PHU + ' mt-2'}>Thời gian còn lại</p>
        <DongHo ketThuc={muc.thoiGianKetThuc} onHetHan={() => setHetHan(true)} />
        {muc.soPhieuDaGui != null && (
          <>
            <p className="mt-2 font-semibold tabular-nums">
              Toàn phiên: {muc.soPhieuDaGui}
              {tongCuTri ? `/${tongCuTri}` : ''} cử tri đã gửi phiếu
            </p>
            {tongCuTri && (
              <progress
                aria-label="Tiến độ gửi phiếu"
                value={muc.soPhieuDaGui}
                max={tongCuTri}
                className="w-full accent-blue-700"
              />
            )}
          </>
        )}
        <p className={LOP_CHU_PHU + ' mt-2'}>Kết quả từng phương án hiển thị sau khi phiên đóng.</p>
      </aside>
    </div>
  )
}

export { PhieuDangMo }
