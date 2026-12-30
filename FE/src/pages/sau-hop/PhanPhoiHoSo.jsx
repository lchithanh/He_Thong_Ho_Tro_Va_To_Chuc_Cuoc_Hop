import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import apiClient from '../../api/apiClient.js'
import { TEN_TEP, chonNhom, loiChon, tepChung } from './phanPhoi.js'

function Chon({ bat, doi, khoa, children }) {
  return (
    <label className="flex items-center gap-2 py-1.5 has-disabled:text-slate-500">
      <input type="checkbox" className="size-4 accent-teal-700" disabled={khoa}
        checked={bat} onChange={(e) => doi(e.target.checked)} />
      {children}
    </label>
  )
}

function NhomNguoiNhan({ ten, ds, daChon, doi, khoa }) {
  const soChon = ds.filter((n) => daChon.includes(n.ma)).length
  if (!ds.length) return null
  return (
    <div>
      <Chon bat={soChon === ds.length} khoa={khoa} doi={(bat) => doi(ds, bat)}>
        <strong>{ten} ({soChon}/{ds.length})</strong>
      </Chon>
      <details className="ml-6">
        <summary className="cursor-pointer text-teal-800">Chọn từng người</summary>
        <div className="max-h-40 overflow-auto">
          {ds.map((n) => (
            <Chon key={n.ma} bat={daChon.includes(n.ma)} khoa={khoa} doi={(bat) => doi([n], bat)}>
              {n.ten} · {n.ma}{!n.coEmail && ' · Thiếu email'}
            </Chon>
          ))}
        </div>
      </details>
    </div>
  )
}

export default function PhanPhoiHoSo({ hop, token, onDong }) {
  const dialog = useRef(null)
  const [mau, setMau] = useState(null)
  const [chon, setChon] = useState([])
  const [thongBao, setThongBao] = useState(true)
  const [email, setEmail] = useState(false)
  const [zip, setZip] = useState(false)
  const [tep, setTep] = useState([])
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [ketQua, setKetQua] = useState(null)
  const url = '/api/cuoc-hop/' + hop.id + '/ho-so-phong-hop/phan-phoi'

  useEffect(() => {
    const hopThoai = dialog.current
    const c = new AbortController()
    hopThoai.showModal()
    apiClient.get(url, { token, signal: c.signal, thongBaoLoi: 'Không tải được người nhận.' })
      .then(({ data }) => {
        if (c.signal.aborted) return
        setMau(data)
        const noiBo = data.danhSach.filter((n) => !n.khach)
        setChon(noiBo.map((n) => n.ma))
        setEmail(!data.loiEmail && noiBo.every((n) => n.coEmail))
      })
      .catch((e) => { if (!c.signal.aborted) setLoi(e.message) })
    return () => {
      c.abort()
      hopThoai.close()
    }
  }, [url, token])

  const ds = mau?.danhSach ?? []
  const noiBo = ds.filter((n) => !n.khach)
  const khach = ds.filter((n) => n.khach)
  const nhan = ds.filter((n) => chon.includes(n.ma))
  const coNoiBo = nhan.some((n) => !n.khach)
  const coKhach = nhan.some((n) => n.khach)
  const choPhep = tepChung(nhan)
  const canhBao = loiChon(nhan, thongBao && coNoiBo, email, zip, tep)

  function doiNguoi(nhom, bat) {
    setChon(chonNhom(chon, nhom, bat))
    if (bat && nhom[0].khach) setEmail(true)
    setZip(false)
    setTep([])
  }

  async function gui() {
    if (canhBao || dangGui) return
    setDangGui(true)
    setLoi('')
    try {
      const { data } = await apiClient.post(url, {
        nguoiNhan: chon, thongBao: thongBao && coNoiBo, email, tep: zip ? tep : [],
        banBienBan: mau.banBienBan, banKetLuan: mau.banKetLuan,
      }, { token, thongBaoLoi: 'Không thể phân phối hồ sơ.' })
      setKetQua(data)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangGui(false)
    }
  }

  return createPortal(
    <dialog ref={dialog} aria-labelledby="ten-phan-phoi" onCancel={(e) => {
      e.preventDefault()
      if (!dangGui) onDong()
    }} className="m-auto w-[94vw] max-w-lg rounded-xl bg-white text-sm text-slate-900 shadow-xl backdrop:bg-slate-900/40">
      <div className="flex max-h-[90dvh] flex-col">
        <header className="border-b p-4">
          <h2 id="ten-phan-phoi" className="text-lg font-bold">Phân phối hồ sơ</h2>
          <p className="break-words text-slate-600">{hop.tieuDe || 'Cuộc họp #' + hop.id}</p>
        </header>
        <div className="space-y-3 overflow-auto p-4">
          {!mau && !loi && <p role="status">Đang kiểm tra quyền nhận hồ sơ…</p>}
          {ketQua && <div role="status">
            <strong>Đã gửi {ketQua.soThongBao} thông báo và {ketQua.soEmail} email.</strong>
            {ketQua.guiLoi.length > 0 && <p className="mt-2 text-red-700">Gửi email thất bại cho {ketQua.guiLoi.join(', ')}.</p>}
          </div>}
          {mau && !ketQua && <fieldset disabled={dangGui} className="space-y-3">
            <NhomNguoiNhan ten="Thành viên nội bộ" ds={noiBo} daChon={chon} doi={doiNguoi} />
            <NhomNguoiNhan ten="Khách mời" ds={khach} daChon={chon} doi={doiNguoi} khoa={!!mau.loiEmail} />
            {!khach.length && <p className="text-slate-600">Khách cần đồng ý tham dự và được chia sẻ PDF còn hiệu lực để có tên ở đây.</p>}
            <div className="flex flex-wrap gap-x-5 border-t pt-2">
              <Chon bat={coNoiBo && thongBao} doi={setThongBao} khoa={!coNoiBo}>Thông báo nội bộ</Chon>
              <Chon bat={email} khoa={!!mau.loiEmail || coKhach} doi={(bat) => {
                setEmail(bat)
                setZip(false)
              }}>Email</Chon>
            </div>
            {mau.loiEmail && <p className="text-amber-800">{mau.loiEmail}</p>}
            <p className="break-all rounded-lg bg-slate-50 p-3 text-slate-700">
              {coNoiBo && <>Liên kết nội bộ<br />{mau.lienKet}</>}
              {coKhach && <span className="block">Cổng khách · {mau.congKhach}</span>}
            </p>
            {email && <>
              <Chon bat={zip} khoa={!choPhep.length} doi={(bat) => {
                setZip(bat)
                setTep(choPhep.filter((ma) => ma !== 'diem-danh'))
              }}>Đính kèm ZIP trong email</Chon>
              {zip && <div className="ml-6">
                {Object.entries(TEN_TEP).map(([ma, ten]) => (
                  <Chon key={ma} bat={tep.includes(ma)} khoa={!choPhep.includes(ma)}
                    doi={(bat) => setTep(bat ? [...tep, ma] : tep.filter((t) => t !== ma))}>{ten}</Chon>
                ))}
              </div>}
              <p className="text-slate-600">
                {zip ? 'Chỉ chọn được tệp mà mọi người nhận đều có quyền xem. Tệp đã gửi không thể thu hồi.'
                  : 'Chỉ gửi liên kết. ZIP cần PDF chính thức hoặc quyền nhận Excel của tất cả người nhận.'}
              </p>
            </>}
            {canhBao && <p className="text-amber-800">{canhBao}</p>}
          </fieldset>}
          {loi && <p role="alert" className="text-red-700">{loi}</p>}
        </div>
        <footer className="flex justify-end gap-4 border-t p-4">
          <button type="button" disabled={dangGui} onClick={onDong}>{ketQua || !mau ? 'Đóng' : 'Hủy'}</button>
          {mau && !ketQua && <button type="button" disabled={!!canhBao || dangGui} onClick={gui}
            className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-50">
            {dangGui ? 'Đang gửi…' : 'Xác nhận gửi (' + chon.length + ')'}
          </button>}
        </footer>
      </div>
    </dialog>, document.body,
  )
}
