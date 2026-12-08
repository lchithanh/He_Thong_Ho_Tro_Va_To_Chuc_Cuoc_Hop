import { useEffect, useRef, useState } from 'react'
import { doiChieuKetLuan } from '../../services/van-ban/ketLuanService.js'

const NHAN = {
  KHOP: 'Khớp nguồn',
  CAN_XAC_MINH: 'Cần xác minh',
  NGUON_BAT_THUONG: 'Nguồn bất thường',
  KHONG_KHOP: 'Sai lệch',
  KHONG_CO_NGUON: 'Chưa có nguồn đã chốt',
}

export default function DoiChieuKetLuan({ cuocHopId, token, noiDung, layNoiDung, chenNoiDung }) {
  const [baoCao, setBaoCao] = useState(null)
  const [dangTai, setDangTai] = useState(false)
  const [loi, setLoi] = useState('')
  const [noiDungDaKiemTra, setNoiDungDaKiemTra] = useState(undefined)
  const yeuCau = useRef(null)
  const [trichDan, setTrichDan] = useState('')

  async function kiemTra(noiDungHienTai) {
    yeuCau.current?.abort()
    const controller = new AbortController()
    yeuCau.current = controller
    setDangTai(true)
    setTrichDan('')
    setLoi('')
    try {
      const data = await doiChieuKetLuan(cuocHopId, token, noiDungHienTai, controller.signal)
      if (!controller.signal.aborted) {
        setBaoCao(data)
        setNoiDungDaKiemTra(noiDungHienTai)
      }
    } catch (err) {
      if (!controller.signal.aborted) { setLoi(err.message); setBaoCao(null) }
    } finally {
      if (!controller.signal.aborted) setDangTai(false)
    }
  }

  useEffect(() => {
    setBaoCao(null)
    kiemTra(undefined)
    return () => yeuCau.current?.abort()
    // Tải nguồn theo cuộc họp; không gửi bản nháp tự động mỗi lần gõ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cuocHopId, token])

  const daThayDoi = !!layNoiDung && noiDung !== undefined && noiDung !== noiDungDaKiemTra
  const bb = baoCao?.bienBan
  const bbDaDuyet = ['DA_PHE_DUYET', 'DA_PHAT_HANH'].includes(bb?.trangThai)
  return (
    <aside className="space-y-3 rounded-lg border border-slate-200 p-3 text-sm phong-toi:border-phong-vien">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">Nguồn dữ liệu và đối chiếu</h4>
        <button type="button" disabled={dangTai} onClick={() => kiemTra(layNoiDung?.())}
          className="rounded-md border px-3 py-1.5 text-sm font-semibold disabled:opacity-60">
          {dangTai ? 'Đang kiểm tra…' : 'Đối chiếu nội dung'}
        </button>
      </div>
      {loi && <p role="alert" className="text-red-800">{loi}</p>}
      {baoCao && <>
        <div className={'rounded-md p-2 ' + (bbDaDuyet ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-950')}>
          <strong>{bbDaDuyet ? 'Biên bản đã được duyệt' : 'Biên bản chưa được duyệt'}</strong>
          {bb && <p>#{bb.bienBanId} · {bb.tieuDe}</p>}
        </div>
        {bbDaDuyet && bb.noiDung && <details className="rounded-md border p-2">
          <summary className="cursor-pointer font-medium">Nội dung biên bản chính thức</summary>
          <label className="mt-2 block text-xs text-slate-600">Bôi đen đoạn đã được duyệt cần đưa vào kết luận</label>
          <textarea readOnly value={bb.noiDung} rows={9}
            aria-label="Nội dung biên bản chính thức"
            onSelect={event => setTrichDan(event.currentTarget.value.slice(event.currentTarget.selectionStart, event.currentTarget.selectionEnd).trim())}
            className="mt-2 w-full rounded border bg-slate-50 p-2 text-sm" />
          {chenNoiDung && <button type="button" disabled={!trichDan}
            onClick={() => chenNoiDung(trichDan, true)}
            className="mt-2 rounded border px-2 py-1 text-blue-800 disabled:opacity-50">Chèn đoạn đã chọn vào kết luận</button>}
        </details>}
        <p role="status" className={daThayDoi ? 'text-amber-800' : baoCao.duocTrinh ? 'text-emerald-800' : 'text-red-800'}>
          {daThayDoi ? 'Nội dung đã thay đổi; hãy đối chiếu lại.' : baoCao.duocTrinh
            ? 'Không phát hiện lỗi chặn trong dữ liệu có cấu trúc.' : 'Chưa đủ điều kiện trình duyệt hoặc phát hành.'}
        </p>
        {baoCao.canhBao.map((muc) => <p key={muc} className="text-xs text-slate-600">{muc}</p>)}
        {baoCao.cacMuc.length === 0 && <p>Không có kết quả biểu quyết, bầu chọn đã chốt để đối chiếu.</p>}
        {baoCao.cacMuc.map((muc) => <div key={muc.ma} className="space-y-2 rounded-md border p-3 phong-toi:border-phong-vien">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <strong>{muc.tieuDe}</strong>
            <span className={muc.chan ? 'text-red-800' : muc.trangThai === 'KHOP' ? 'text-emerald-800' : 'text-amber-800'}>
              {NHAN[muc.trangThai] || muc.trangThai}
            </span>
          </div>
          <p className="text-xs text-slate-500">{muc.ma}</p>
          <p className="whitespace-pre-wrap break-words">{muc.noiDungNguon}</p>
          {muc.canhBao.map((canhBao) => <p key={canhBao} className="text-xs text-amber-800">{canhBao}</p>)}
          {chenNoiDung && muc.noiDungNguon && !muc.chan && <button type="button"
            className="rounded-md border px-2 py-1 text-blue-800" onClick={() => chenNoiDung(muc.noiDungNguon)}>
            Chèn vào kết luận
          </button>}
        </div>)}
      </>}
    </aside>
  )
}
