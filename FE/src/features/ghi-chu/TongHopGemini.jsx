import { useEffect, useState, useRef } from 'react'
import { aiApi } from '../../api/aiApi.js'
import { useTacVuAI } from '../../services/useTacVuAI.js'
import { buttons } from './styles.js'
import { nguoiPhatBieuTheoNguon } from './nguoiPhatBieuTongHop.js'

export default function TongHopGemini({ danhSach, cuocHopId, token }) {
  const [ghiChuDaChon, setGhiChuDaChon] = useState(null)
  const [lichSu, setLichSu] = useState([])
  const [ketQuaAI, setKetQuaAI] = useState(null)
  const [loi, setLoi] = useState('')
  const [dongYGuiAI, setDongYGuiAI] = useState(false)
  const [nhiemVu, setNhiemVu] = useState([])
  const [taoLai, setTaoLai] = useState(false)
  const [banNhap, setBanNhap] = useState(null)
  const [dangLuu, setDangLuu] = useState(false)
  const draftLock = useRef(false)
  const receivedJob = useRef(false)
  const task = useTacVuAI(
    cuocHopId,
    token,
    'TONG_HOP',
    (r) => {
      if (!r) return
      receivedJob.current = true
      setLoi('')
      napKetQua(r)
      setTaoLai(false)
      setLichSu((old) => [r, ...old.filter((x) => x.ketQuaAiId !== r.ketQuaAiId)].slice(0, 10))
    },
    setLoi,
  )
  const busy = task.busy
  const [soGiayDaQua, setSoGiayDaQua] = useState(0)
  useEffect(() => {
    if (!busy) {
      setSoGiayDaQua(0)
      return
    }
    const start = Date.now()
    const timer = setInterval(() => setSoGiayDaQua(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [busy])
  const notes = danhSach || [],
    ids = ghiChuDaChon ?? notes.map((n) => n.ghiChuId)
  const selected = notes.filter((n) => ids.includes(n.ghiChuId))
  function napKetQua(r) {
    setKetQuaAI(r)
    setNhiemVu(r?.hoSo?.ketQua?.nhiemVu || [])
  }
  useEffect(() => {
    receivedJob.current = false
    let live = true
    aiApi
      .summaryHistory(cuocHopId, token)
      .then((h) => {
        if (live) {
          setLichSu(h)
          if (!receivedJob.current) napKetQua(h[0] || null)
        }
      })
      .catch((e) => {
        if (live) setLoi(e.message)
      })
    aiApi
      .summaryDraft(cuocHopId, token)
      .then((h) => {
        if (live) setBanNhap(h[0] || null)
      })
      .catch((e) => {
        if (live) setLoi(e.message)
      })
    return () => {
      live = false
    }
  }, [cuocHopId, token])
  const run = () => {
    if (busy || !dongYGuiAI) return
    setLoi('')
    void task.start(
      selected.map((n) => ({ ghiChuId: n.ghiChuId, phienBan: n.phienBan })),
      taoLai,
    )
  }
  const saveDraft = async () => {
    if (draftLock.current || !ketQuaAI) return
    draftLock.current = true
    setDangLuu(true)
    setLoi('')
    try {
      setBanNhap(await aiApi.saveSummaryDraft(cuocHopId, token, ketQuaAI.ketQuaAiId))
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangLuu(false)
      draftLock.current = false
    }
  }
  const k = ketQuaAI?.hoSo?.ketQua
  const stale = ketQuaAI?.hoSo?.nguon?.some(
    (s) => !notes.some((n) => n.ghiChuId === s.ghiChuId && n.phienBan === s.phienBan),
  )
  const source = (n) => (
    <small className="block text-slate-500 phong-toi:text-phong-chu-phu">
      Nguồn: {(n.nguon ?? []).map((id) => 'GC-' + id).join(', ') || 'Chưa xác định'}
    </small>
  )
  const speaker = (n) => {
    const { ten, thieuNguon, khongChiDinh, coNguonAi } = nguoiPhatBieuTheoNguon(
      n,
      notes,
      ketQuaAI?.hoSo?.nguon,
    )
    return (
      <div className="space-y-1">
        <p className="text-sm font-semibold text-teal-800 phong-toi:text-phong-xanh">
          {ten.length > 1 ? 'Người phát biểu theo các ghi chú: ' : 'Người phát biểu: '}
          {ten.join(' · ') || 'Chưa xác định'}
        </p>
        {(thieuNguon || khongChiDinh || coNguonAi) && (
          <p className="text-xs text-amber-700 phong-toi:text-phong-vang">
            {[
              thieuNguon && 'Có nguồn đã thay đổi hoặc không còn tồn tại.',
              khongChiDinh && 'Có ghi chú chưa chỉ định người phát biểu.',
              coNguonAi && 'Có ghi chú dùng nguồn AI; cần thư ký xác nhận người phát biểu.',
            ]
              .filter(Boolean)
              .join(' ')}
          </p>
        )}
      </div>
    )
  }
  const section = (title, list, hienNguoi = false) => (
    <section className="space-y-2">
      <h4 className="font-semibold">{title}</h4>
      {list?.length ? (
        list.map((n, i) => (
          <div
            key={i}
            className="space-y-1 rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien"
          >
            {hienNguoi && speaker(n)}
            <p className="whitespace-pre-wrap">{n.noiDung}</p>
            {source(n)}
          </div>
        ))
      ) : (
        <p className="text-xs">Không có nội dung.</p>
      )}
    </section>
  )
  return (
    <div className="space-y-3 text-sm">
      <details className="rounded border border-slate-200 p-2 phong-toi:border-phong-vien">
        <summary className="cursor-pointer font-semibold">
          Chọn nguồn ({selected.length}/{notes.length})
        </summary>
        <div className="flex gap-2 py-2">
          <button type="button" onClick={() => setGhiChuDaChon(null)} className={buttons.secondary}>
            Tất cả
          </button>
          <button type="button" onClick={() => setGhiChuDaChon([])} className={buttons.secondary}>
            Bỏ chọn
          </button>
        </div>
        <div className="max-h-60 overflow-auto space-y-2">
          {notes.map((n) => (
            <label key={n.ghiChuId} className="flex gap-2">
              <input
                type="checkbox"
                checked={ids.includes(n.ghiChuId)}
                onChange={(e) =>
                  setGhiChuDaChon(
                    e.target.checked ? [...ids, n.ghiChuId] : ids.filter((id) => id !== n.ghiChuId),
                  )
                }
              />
              <span className="min-w-0 break-words">
                GC-{n.ghiChuId} · V{n.phienBan} ·{' '}
                {(n.yKienChinh || n.noiDungChot || '').slice(0, 100)}
              </span>
            </label>
          ))}
        </div>
      </details>
      <label className="flex gap-2 text-xs">
        <input
          type="checkbox"
          checked={dongYGuiAI}
          onChange={(e) => setDongYGuiAI(e.target.checked)}
        />{' '}
        Đồng ý gửi các ghi chú đã chọn đến Gemini.
      </label>
      <label className="flex gap-2 text-xs">
        <input
          type="checkbox"
          checked={taoLai}
          disabled={busy}
          onChange={(e) => setTaoLai(e.target.checked)}
        />{' '}
        Tổng hợp lại bằng Gemini (bỏ qua bản đã lưu).
      </label>
      <button
        type="button"
        className={buttons.primary + ' w-full'}
        disabled={busy || dangLuu || !dongYGuiAI || !selected.length || selected.length > 100}
        onClick={run}
      >
        {busy ? 'Đang tổng hợp…' : '✦ Tổng hợp Gemini'}
      </button>
      {busy && (
        <div role="status" className="rounded border border-teal-300 p-2 text-xs space-y-2">
          <p>Đang tổng hợp ghi chú · {soGiayDaQua}s</p>
          <div className="em-wait-track" aria-hidden="true" />
          <p>
            Nếu nguồn không đổi, hệ thống dùng lại kết quả đã lưu. Bạn có thể chuyển tab; tác vụ vẫn
            chạy trên máy chủ.
          </p>
        </div>
      )}
      {task.job?.trangThai === 'CHO_XU_LY' && <p role="status">Đang xếp hàng.</p>}
      {task.loiKetNoi && (
        <p role="status" className="text-xs text-amber-700">
          {task.loiKetNoi} · Hệ thống sẽ kiểm tra lại.
        </p>
      )}
      {loi && (
        <div role="alert" className="rounded-lg border border-rose-300 p-3 text-rose-700 space-y-1">
          <strong>Lỗi tổng hợp AI</strong>
          <p>{loi}</p>
          <p className="text-xs">
            Ghi chú gốc và nháp đã lưu không bị thay đổi. Có thể chuyển về Tổng hợp gốc để tiếp tục.
          </p>
        </div>
      )}
      {k && (
        <>
          <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
            Bản tham khảo #{ketQuaAI.ketQuaAiId} · {ketQuaAI.hoSo.model}. Không thay thế kết luận
            chính thức.
          </p>
          {ketQuaAI.hoSo.canhBao && (
            <p role="alert" className="rounded border border-amber-300 p-2 text-xs text-amber-700">
              {ketQuaAI.hoSo.canhBao}
            </p>
          )}
          {stale && (
            <p role="alert" className="text-amber-700">
              Nguồn ghi chú đã thay đổi hoặc bị xóa. Hãy tổng hợp lại.
            </p>
          )}
          {section('I. Nội dung thảo luận', k.thaoLuan, true)}
          {section('II. Kết luận cần xác nhận', k.ketLuan, true)}
          <section className="space-y-2">
            <h4 className="font-semibold">III. Nội dung công việc được ghi nhận</h4>
            <p className="text-xs">
              Nội dung tham khảo, không tạo nhiệm vụ hệ thống. Hiệu chỉnh chỉ áp dụng cho bản sao.
            </p>
            {nhiemVu.length ? (
              <table className="w-full table-fixed border-collapse text-xs">
                <thead>
                  <tr>
                    {['Phụ trách', 'Nội dung', 'Thời hạn'].map((x) => (
                      <th key={x} className="border border-slate-200 p-1 text-left">
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {nhiemVu.map((n, i) => (
                    <tr key={i}>
                      {['phuTrach', 'noiDung', 'thoiHan'].map((f) => (
                        <td key={f} className="border border-slate-200 align-top p-1">
                          <textarea
                            aria-label={f + ' ' + (i + 1)}
                            rows={3}
                            className="w-full resize-y bg-transparent"
                            value={n[f]}
                            onChange={(e) =>
                              setNhiemVu((old) =>
                                old.map((x, j) => (j === i ? { ...x, [f]: e.target.value } : x)),
                              )
                            }
                          />
                          {f === 'noiDung' && (
                            <>
                              {speaker(n)}
                              {source(n)}
                            </>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>Chưa có nội dung phân công.</p>
            )}
            <button
              type="button"
              className={buttons.secondary}
              disabled={!nhiemVu.length || stale}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    'NỘI DUNG CÔNG VIỆC ĐƯỢC GHI NHẬN\n' +
                      nhiemVu
                        .map(
                          (n, i) =>
                            i +
                            1 +
                            '. ' +
                            (n.phuTrach || 'Chưa xác định') +
                            ' — ' +
                            n.noiDung +
                            ' — ' +
                            (n.thoiHan || 'Chưa xác định'),
                        )
                        .join('\n'),
                  )
                  setLoi('')
                } catch {
                  setLoi('Không thể sao chép')
                }
              }}
            >
              Sao chép nội dung
            </button>
          </section>
          {section('IV. Nội dung cần rà soát', k.canhBao)}
          <button
            type="button"
            className={buttons.primary + ' w-full'}
            disabled={busy || dangLuu || stale}
            onClick={saveDraft}
          >
            {dangLuu
              ? 'Đang lưu…'
              : banNhap?.tongHopId === ketQuaAI.ketQuaAiId
                ? 'Đã đưa vào nháp AI · Lưu lại'
                : 'Đưa vào nháp AI'}
          </button>
          <p className="text-xs">
            Lưu bản tổng hợp gốc đã chọn (không gửi lại Gemini). Các hiệu chỉnh trong bảng chỉ dùng
            khi sao chép.
          </p>
        </>
      )}
      {banNhap && (
        <details open className="rounded-lg border border-teal-200 p-3 space-y-2">
          <summary className="font-semibold cursor-pointer">
            Nháp AI đã lưu · Bản #{banNhap.tongHopId}
          </summary>
          <p className="text-xs">
            Dùng lại khi lập biên bản sau họp; không phải biên bản chính thức.
          </p>
          {banNhap.canTongHopLai && (
            <p className="text-xs text-amber-700">
              Nháp chưa bao phủ toàn bộ ghi chú hiện tại hoặc nguồn đã thay đổi. Cần tổng hợp lại
              trước khi lập biên bản.
            </p>
          )}
          <p className="whitespace-pre-wrap text-xs max-h-80 overflow-auto">{banNhap.noiDung}</p>
        </details>
      )}
      <details>
        <summary className="cursor-pointer font-semibold">
          Lịch sử tổng hợp ({lichSu.length})
        </summary>
        {lichSu.map((h) => (
          <button
            type="button"
            key={h.ketQuaAiId}
            className={buttons.secondary + ' w-full mt-1'}
            onClick={() => napKetQua(h)}
          >
            Bản #{h.ketQuaAiId}
          </button>
        ))}
      </details>
    </div>
  )
}
