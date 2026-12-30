import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import apiClient from '../../api/apiClient.js'
import { VAN_BAN, chonNhom, loiChon, tepChung } from './phanPhoi.js'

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
  const [vanBan, setVanBan] = useState([])
  const [xemQuyen, setXemQuyen] = useState(false)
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
        const ds = []
        if (data.banBienBan) ds.push('bien-ban')
        if (data.banKetLuan) ds.push('ket-luan')
        setVanBan(ds)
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
  const daCap = ds.filter((n) => n.daCap.length)
  const coPdf = vanBan.length > 0 && vanBan.every((ma) => tepChung(nhan).includes(ma))
  const canhBao = loiChon(nhan, vanBan, email, zip)

  function doiNguoi(nhom, bat) {
    setChon(chonNhom(chon, nhom, bat))
    setZip(false)
  }

  async function luu(nguoi, loai) {
    const thuHoi = !!nguoi
    if (dangGui || (!thuHoi && canhBao)) return
    if (thuHoi && !window.confirm('Thu hồi quyền xem ' + VAN_BAN[loai] + ' của ' + nguoi.ten + '?')) return
    setDangGui(true)
    setLoi('')
    try {
      const { data } = await apiClient.post(url, {
        thuHoi,
        nguoiNhan: thuHoi ? [nguoi.ma] : chon,
        vanBan: thuHoi ? [loai] : vanBan,
        thongBao: !thuHoi && thongBao && coNoiBo,
        email: !thuHoi && email,
        tep: !thuHoi && email && zip ? vanBan : [],
        banBienBan: mau.banBienBan, banKetLuan: mau.banKetLuan,
      }, { token, thongBaoLoi: 'Không thể cập nhật quyền hồ sơ.' })
      const danhSach = ds.map((n) => {
        if (thuHoi && n.ma === nguoi.ma) return { ...n, daCap: n.daCap.filter((ma) => ma !== loai) }
        if (!thuHoi && chon.includes(n.ma)) return { ...n, daCap: [...new Set([...n.daCap, ...vanBan])] }
        return n
      })
      setMau({ ...mau, danhSach })
      setKetQua({ ...data, tin: thuHoi ? 'Đã thu hồi quyền của ' + nguoi.ten : 'Đã cấp quyền cho ' + chon.length + ' người.' })
      setXemQuyen(true)
      setChon([])
      setZip(false)
      setEmail(false)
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
          {mau && <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
            {[false, true].map((xem) => (
              <button key={String(xem)} type="button" disabled={dangGui} aria-pressed={xemQuyen === xem}
                className="flex-1 rounded-md py-2 font-semibold aria-pressed:bg-white aria-pressed:text-teal-800 aria-pressed:shadow-sm"
                onClick={() => { setXemQuyen(xem); setLoi(''); setKetQua(null) }}>
                {xem ? 'Đã cấp (' + daCap.length + ')' : 'Cấp quyền'}
              </button>
            ))}
          </div>}
          {ketQua && <div role="status" className="rounded-lg bg-teal-50 p-3 text-teal-900">
            <strong>{ketQua.tin}</strong>
            {(ketQua.soThongBao > 0 || ketQua.soEmail > 0) &&
              <p>Đã gửi {ketQua.soThongBao} thông báo và {ketQua.soEmail} email.</p>}
            {ketQua.guiLoi.length > 0 && <p className="text-red-700">Không gửi được email cho {ketQua.guiLoi.join(', ')}.</p>}
          </div>}
          {mau && xemQuyen && <>
            {!daCap.length && <p>Chưa cấp quyền cho ai ở phiên bản hiện tại.</p>}
            {daCap.map((n) => (
              <div key={n.ma} className="border-b pb-2">
                <strong>{n.ten}</strong> · {n.khach ? 'Khách' : 'Thành viên'} · {n.ma}
                {n.daCap.map((ma) => (
                  <div key={ma} className="flex items-center justify-between">
                    {VAN_BAN[ma]}
                    <button type="button" disabled={dangGui} className="py-2 font-semibold text-red-700"
                      onClick={() => luu(n, ma)}>Thu hồi</button>
                  </div>
                ))}
              </div>
            ))}
            <p className="text-slate-600">Thu hồi sẽ chặn lần xem và tải tiếp theo. Tệp đã tải hoặc đã gửi qua email vẫn còn trên thiết bị người nhận.</p>
          </>}
          {mau && !xemQuyen && <fieldset disabled={dangGui} className="space-y-3">
            <div className="flex flex-wrap gap-x-5">
              {Object.entries(VAN_BAN).map(([ma, ten]) => {
                const ban = ma === 'bien-ban' ? mau.banBienBan : mau.banKetLuan
                return ban > 0 && <Chon key={ma} bat={vanBan.includes(ma)} doi={(bat) => {
                  setVanBan(bat ? [...vanBan, ma] : vanBan.filter((v) => v !== ma))
                  setZip(false)
                }}>{ten} · v{ban}</Chon>
              })}
            </div>
            <div className="border-y py-2">
              <NhomNguoiNhan ten="Thành viên" ds={noiBo} daChon={chon} doi={doiNguoi} />
              <NhomNguoiNhan ten="Khách ngoài" ds={khach} daChon={chon} doi={doiNguoi} />
              {!khach.length && <p className="text-slate-600">Khách cần đồng ý tham dự và văn bản cần có PDF chính thức.</p>}
            </div>
            {coNoiBo && <Chon bat={thongBao} doi={setThongBao}>Thông báo trong hệ thống</Chon>}
            {coKhach && <p>Khách xem tại cổng khách sau khi đăng nhập.</p>}
            <Chon bat={email} khoa={!!mau.loiEmail} doi={(bat) => {
              setEmail(bat)
              setZip(false)
            }}>Gửi liên kết qua email</Chon>
            {mau.loiEmail && <p className="text-slate-600">{mau.loiEmail}</p>}
            {email && <div className="ml-6">
              <Chon bat={zip} khoa={!coPdf} doi={setZip}>Đính kèm ZIP văn bản đã chọn</Chon>
              {!coPdf && <p>Cần PDF chính thức cho từng văn bản.</p>}
              {zip && <p className="text-amber-800">Không thể thu hồi bản đính kèm đã gửi.</p>}
            </div>}
            {canhBao && <p className="text-slate-600">{canhBao}</p>}
          </fieldset>}
          {loi && <p role="alert" className="text-red-700">{loi}</p>}
        </div>
        <footer className="flex justify-end gap-4 border-t p-4">
          <button type="button" disabled={dangGui} onClick={onDong}>Đóng</button>
          {mau && !xemQuyen && <button type="button" disabled={!!canhBao || dangGui} onClick={() => luu()}
            className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-50">
            {dangGui ? 'Đang lưu…' : 'Cấp quyền (' + chon.length + ')'}
          </button>}
        </footer>
      </div>
    </dialog>, document.body,
  )
}
