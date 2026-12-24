import { useState, useEffect } from 'react'
import { aiApi } from '../api/aiApi.js'
import { layGhiChuCuocHop } from '../api/ghiChuCuocHopApi.js'
import { NoiDungSoanThao } from './SoanThaoVanBan.jsx'

const cell = (v) =>
  String(v ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\|/g, '｜')
    .trim() || 'Chưa xác định'
const source = (n) => ' (Nguồn: ' + n.nguon.map((id) => 'GC-' + id).join(', ') + ')'
export default function NguonTongHopGemini({ cuocHopId, token, disabled, onChen }) {
  const [history, H] = useState([]),
    [selected, S] = useState(null),
    [notes, N] = useState(null),
    [error, E] = useState(''),
    [busy, B] = useState(false),
    [parts, P] = useState([]),
    [tasks, T] = useState([])
  const [notice, A] = useState('')
  useEffect(() => {
    H([])
    S(null)
    N(null)
    P([])
    T([])
    E('')
    A('')
  }, [cuocHopId, token])
  function choose(r) {
    S(r)
    P([])
    T((r?.hoSo?.ketQua?.nhiemVu || []).map((n) => ({ ...n })))
    A('')
  }
  async function load() {
    B(true)
    E('')
    N(null)
    A('')
    try {
      const [h, n] = await Promise.all([
        aiApi.summaryHistory(cuocHopId, token),
        layGhiChuCuocHop(cuocHopId, token),
      ])
      H(h)
      N(n)
      choose(h[0] || null)
    } catch (e) {
      E(e.message)
    } finally {
      B(false)
    }
  }
  const k = selected?.hoSo?.ketQua
  const stale =
    !notes ||
    selected?.hoSo?.nguon?.some(
      (s) => !notes.some((n) => n.ghiChuId === s.ghiChuId && n.phienBan === s.phienBan),
    )
  const sections = [
    ['thaoLuan', 'Nội dung thảo luận'],
    ['ketLuan', 'Kết luận cần xác nhận'],
    ['nhiemVu', 'Phân công nhiệm vụ'],
  ]
  const blocks = []
  for (const [id, label] of sections) {
    if (!parts.includes(id)) continue
    if (id === 'nhiemVu' && tasks.length)
      blocks.push(
        '## ' +
          label +
          '\n| Phụ trách | Nội dung thực hiện | Thời hạn |\n| --- | --- | --- |\n' +
          tasks
            .map(
              (n) =>
                '| ' + cell(n.phuTrach) + ' | ' + cell(n.noiDung) + ' | ' + cell(n.thoiHan) + ' |',
            )
            .join('\n'),
      )
    else if (k?.[id]?.length)
      blocks.push(
        '## ' +
          label +
          '\n' +
          k[id].map((n) => '- ' + n.noiDung.replace(/[\r\n]+/g, ' ')).join('\n'),
      )
  }
  const preview = blocks.join('\n\n')
  async function insert(e) {
    const form = e.currentTarget.form
    if (!form || !preview || stale || disabled || busy) return
    B(true)
    E('')
    A('')
    try {
      const current = await layGhiChuCuocHop(cuocHopId, token)
      N(current)
      if (
        selected.hoSo.nguon.some(
          (s) => !current.some((n) => n.ghiChuId === s.ghiChuId && n.phienBan === s.phienBan),
        )
      ) {
        E('Nguồn đã thay đổi. Hãy tổng hợp lại trong Sổ thư ký.')
        return
      }
      if (form.isConnected && onChen(form, preview, selected.ketQuaAiId))
        A('Đã chèn vào bản nháp. Kiểm tra và lưu biên bản.')
    } catch (err) {
      E(err.message)
    } finally {
      B(false)
    }
  }
  return (
    <section className="space-y-3 min-w-0 text-sm">
      <p className="text-xs">
        Dùng bản tổng hợp đã lưu, không gọi lại Gemini. Nội dung phân công chỉ là văn bản tham khảo.
      </p>
      <button type="button" className="em-action" disabled={busy || disabled} onClick={load}>
        {busy ? 'Đang kiểm tra…' : 'Tải bản tổng hợp từ Sổ thư ký'}
      </button>
      {error && (
        <p role="alert" className="text-rose-700">
          {error}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {notes && history.length === 0 && <p>Chưa có bản tổng hợp Gemini.</p>}
      {k && (
        <>
          <label className="block">
            Bản tổng hợp
            <select
              className="block w-full border rounded p-2 bg-transparent"
              value={selected.ketQuaAiId}
              disabled={busy}
              onChange={(e) => choose(history.find((h) => String(h.ketQuaAiId) === e.target.value))}
            >
              {history.map((h) => (
                <option key={h.ketQuaAiId} value={h.ketQuaAiId}>
                  #{h.ketQuaAiId} · {h.hoSo.model}
                </option>
              ))}
            </select>
          </label>
          {stale && (
            <p role="alert" className="text-amber-700">
              Nguồn đã thay đổi hoặc chưa được xác minh. Không thể chèn.
            </p>
          )}
          {sections.map(([id, label]) => (
            <label key={id} className="flex gap-2 items-center">
              <input
                type="checkbox"
                disabled={busy || !(id === 'nhiemVu' ? tasks.length : k[id]?.length)}
                checked={parts.includes(id)}
                onChange={(e) =>
                  P((old) => (e.target.checked ? [...old, id] : old.filter((x) => x !== id)))
                }
              />
              {label}
            </label>
          ))}
          {parts.includes('nhiemVu') &&
            tasks.map((n, i) => (
              <fieldset key={i} className="border rounded p-2 space-y-2">
                <legend>Phân công {i + 1}</legend>
                {[
                  ['phuTrach', 'Phụ trách'],
                  ['noiDung', 'Nội dung'],
                  ['thoiHan', 'Thời hạn'],
                ].map(([f, label]) => (
                  <label key={f} className="block text-xs">
                    {label}
                    <textarea
                      disabled={busy}
                      rows={f === 'noiDung' ? 3 : 1}
                      className="block w-full border rounded p-1 bg-transparent"
                      value={n[f] ?? ''}
                      onChange={(e) =>
                        T((old) => old.map((x, j) => (j === i ? { ...x, [f]: e.target.value } : x)))
                      }
                    />
                  </label>
                ))}
                <small>{source(n)}</small>
              </fieldset>
            ))}
          {k.canhBao?.length > 0 && (
            <details>
              <summary className="text-amber-700">
                Cảnh báo cần rà soát ({k.canhBao.length})
              </summary>
              {k.canhBao.map((n, i) => (
                <p key={i}>
                  {n.noiDung}
                  {source(n)}
                </p>
              ))}
            </details>
          )}
          <p className="text-xs">
            Nguồn bản tổng hợp:{' '}
            {selected.hoSo.nguon.map((n) => 'GC-' + n.ghiChuId + ' V' + n.phienBan).join(', ')}
          </p>
          {preview && (
            <div className="border rounded p-2">
              <strong>Xem trước nội dung chèn</strong>
              <NoiDungSoanThao noiDung={preview} />
            </div>
          )}
          <button
            type="button"
            className="em-action"
            disabled={disabled || busy || stale || !preview}
            onClick={insert}
          >
            Chèn vào cuối bản nháp
          </button>
        </>
      )}
    </section>
  )
}
