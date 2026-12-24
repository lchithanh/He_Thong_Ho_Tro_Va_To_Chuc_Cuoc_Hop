import { useEffect, useState, useRef } from 'react'
import { aiApi } from '../../api/aiApi.js'
import { useTacVuAI } from '../../services/useTacVuAI.js'
import { buttons } from './styles.js'
import { nguoiPhatBieuTheoNguon } from './nguoiPhatBieuTongHop.js'
export default function TongHopGemini({ danhSach, cuocHopId, token }) {
  const [chosen, S] = useState(null),
    [history, H] = useState([]),
    [result, R] = useState(null),
    [error, E] = useState(''),
    [consent, C] = useState(false),
    [tasks, T] = useState([])
  const [force, Force] = useState(false),
    [draft, Draft] = useState(null),
    [saving, Saving] = useState(false)
  const draftLock = useRef(false)
  const receivedJob = useRef(false)
  const task = useTacVuAI(
    cuocHopId,
    token,
    'TONG_HOP',
    (r) => {
      if (!r) return
      receivedJob.current = true
      E('')
      load(r)
      Force(false)
      H((old) => [r, ...old.filter((x) => x.ketQuaAiId !== r.ketQuaAiId)].slice(0, 10))
    },
    E,
  )
  const busy = task.busy
  const [elapsed, Elapsed] = useState(0)
  useEffect(() => {
    if (!busy) {
      Elapsed(0)
      return
    }
    const start = Date.now()
    const timer = setInterval(() => Elapsed(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [busy])
  const notes = danhSach || [],
    ids = chosen ?? notes.map((n) => n.ghiChuId)
  const selected = notes.filter((n) => ids.includes(n.ghiChuId))
  const load = (r) => {
    R(r)
    T(r?.hoSo?.ketQua?.nhiemVu || [])
  }
  useEffect(() => {
    receivedJob.current = false
    let live = true
    aiApi
      .summaryHistory(cuocHopId, token)
      .then((h) => {
        if (live) {
          H(h)
          if (!receivedJob.current) load(h[0] || null)
        }
      })
      .catch((e) => {
        if (live) E(e.message)
      })
    aiApi
      .summaryDraft(cuocHopId, token)
      .then((h) => {
        if (live) Draft(h[0] || null)
      })
      .catch((e) => {
        if (live) E(e.message)
      })
    return () => {
      live = false
    }
  }, [cuocHopId, token])
  const run = () => {
    if (busy || !consent) return
    E('')
    void task.start(
      selected.map((n) => ({ ghiChuId: n.ghiChuId, phienBan: n.phienBan })),
      force,
    )
  }
  const saveDraft = async () => {
    if (draftLock.current || !result) return
    draftLock.current = true
    Saving(true)
    E('')
    try {
      Draft(await aiApi.saveSummaryDraft(cuocHopId, token, result.ketQuaAiId))
    } catch (e) {
      E(e.message)
    } finally {
      Saving(false)
      draftLock.current = false
    }
  }
  const k = result?.hoSo?.ketQua
  const stale = result?.hoSo?.nguon?.some(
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
      result?.hoSo?.nguon,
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
          <button type="button" onClick={() => S(null)} className={buttons.secondary}>
            Tất cả
          </button>
          <button type="button" onClick={() => S([])} className={buttons.secondary}>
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
                  S(e.target.checked ? [...ids, n.ghiChuId] : ids.filter((id) => id !== n.ghiChuId))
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
        <input type="checkbox" checked={consent} onChange={(e) => C(e.target.checked)} /> Đồng ý gửi
        các ghi chú đã chọn đến Gemini.
      </label>
      <label className="flex gap-2 text-xs">
        <input
          type="checkbox"
          checked={force}
          disabled={busy}
          onChange={(e) => Force(e.target.checked)}
        />{' '}
        Tổng hợp lại bằng Gemini (bỏ qua bản đã lưu).
      </label>
      <button
        type="button"
        className={buttons.primary + ' w-full'}
        disabled={busy || saving || !consent || !selected.length || selected.length > 100}
        onClick={run}
      >
        {busy ? 'Đang tổng hợp…' : '✦ Tổng hợp Gemini'}
      </button>
      {busy && (
        <div role="status" className="rounded border border-teal-300 p-2 text-xs space-y-2">
          <p>Đang tổng hợp ghi chú · {elapsed}s</p>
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
      {error && (
        <div role="alert" className="rounded-lg border border-rose-300 p-3 text-rose-700 space-y-1">
          <strong>Lỗi tổng hợp AI</strong>
          <p>{error}</p>
          <p className="text-xs">
            Ghi chú gốc và nháp đã lưu không bị thay đổi. Có thể chuyển về Tổng hợp gốc để tiếp tục.
          </p>
        </div>
      )}
      {k && (
        <>
          <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
            Bản tham khảo #{result.ketQuaAiId} · {result.hoSo.model}. Không thay thế kết luận chính
            thức.
          </p>
          {result.hoSo.canhBao && (
            <p role="alert" className="rounded border border-amber-300 p-2 text-xs text-amber-700">
              {result.hoSo.canhBao}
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
            {tasks.length ? (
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
                  {tasks.map((n, i) => (
                    <tr key={i}>
                      {['phuTrach', 'noiDung', 'thoiHan'].map((f) => (
                        <td key={f} className="border border-slate-200 align-top p-1">
                          <textarea
                            aria-label={f + ' ' + (i + 1)}
                            rows={3}
                            className="w-full resize-y bg-transparent"
                            value={n[f]}
                            onChange={(e) =>
                              T((old) =>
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
              disabled={!tasks.length || stale}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    'NỘI DUNG CÔNG VIỆC ĐƯỢC GHI NHẬN\n' +
                      tasks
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
                  E('')
                } catch {
                  E('Không thể sao chép')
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
            disabled={busy || saving || stale}
            onClick={saveDraft}
          >
            {saving
              ? 'Đang lưu…'
              : draft?.tongHopId === result.ketQuaAiId
                ? 'Đã đưa vào nháp AI · Lưu lại'
                : 'Đưa vào nháp AI'}
          </button>
          <p className="text-xs">
            Lưu bản tổng hợp gốc đã chọn (không gửi lại Gemini). Các hiệu chỉnh trong bảng chỉ dùng
            khi sao chép.
          </p>
        </>
      )}
      {draft && (
        <details open className="rounded-lg border border-teal-200 p-3 space-y-2">
          <summary className="font-semibold cursor-pointer">
            Nháp AI đã lưu · Bản #{draft.tongHopId}
          </summary>
          <p className="text-xs">
            Dùng lại khi lập biên bản sau họp; không phải biên bản chính thức.
          </p>
          {draft.canTongHopLai && (
            <p className="text-xs text-amber-700">
              Nháp chưa bao phủ toàn bộ ghi chú hiện tại hoặc nguồn đã thay đổi. Cần tổng hợp lại
              trước khi lập biên bản.
            </p>
          )}
          <p className="whitespace-pre-wrap text-xs max-h-80 overflow-auto">{draft.noiDung}</p>
        </details>
      )}
      <details>
        <summary className="cursor-pointer font-semibold">
          Lịch sử tổng hợp ({history.length})
        </summary>
        {history.map((h) => (
          <button
            type="button"
            key={h.ketQuaAiId}
            className={buttons.secondary + ' w-full mt-1'}
            onClick={() => load(h)}
          >
            Bản #{h.ketQuaAiId}
          </button>
        ))}
      </details>
    </div>
  )
}
