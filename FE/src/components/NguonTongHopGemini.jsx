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
  const [lichSu, setLichSu] = useState([])
  const [mucDaChon, setMucDaChon] = useState(null)
  const [ghiChu, setGhiChu] = useState(null)
  const [loi, setLoi] = useState('')
  const [dangXuLy, setDangXuLy] = useState(false)
  const [cacPhan, setCacPhan] = useState([])
  const [nhiemVu, setNhiemVu] = useState([])
  const [thongBao, setThongBao] = useState('')
  useEffect(() => {
    setLichSu([])
    setMucDaChon(null)
    setGhiChu(null)
    setCacPhan([])
    setNhiemVu([])
    setLoi('')
    setThongBao('')
  }, [cuocHopId, token])
  function choose(r) {
    setMucDaChon(r)
    setCacPhan([])
    setNhiemVu((r?.hoSo?.ketQua?.nhiemVu || []).map((n) => ({ ...n })))
    setThongBao('')
  }
  async function load() {
    setDangXuLy(true)
    setLoi('')
    setGhiChu(null)
    setThongBao('')
    try {
      const [h, n] = await Promise.all([
        aiApi.summaryHistory(cuocHopId, token),
        layGhiChuCuocHop(cuocHopId, token),
      ])
      setLichSu(h)
      setGhiChu(n)
      choose(h[0] || null)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangXuLy(false)
    }
  }
  const k = mucDaChon?.hoSo?.ketQua
  const stale =
    !ghiChu ||
    mucDaChon?.hoSo?.nguon?.some(
      (s) => !ghiChu.some((n) => n.ghiChuId === s.ghiChuId && n.phienBan === s.phienBan),
    )
  const sections = [
    ['thaoLuan', 'Nội dung thảo luận'],
    ['ketLuan', 'Kết luận cần xác nhận'],
    ['nhiemVu', 'Phân công nhiệm vụ'],
  ]
  const blocks = []
  for (const [id, label] of sections) {
    if (!cacPhan.includes(id)) continue
    if (id === 'nhiemVu' && nhiemVu.length)
      blocks.push(
        '## ' +
          label +
          '\n| Phụ trách | Nội dung thực hiện | Thời hạn |\n| --- | --- | --- |\n' +
          nhiemVu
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
    if (!form || !preview || stale || disabled || dangXuLy) return
    setDangXuLy(true)
    setLoi('')
    setThongBao('')
    try {
      const current = await layGhiChuCuocHop(cuocHopId, token)
      setGhiChu(current)
      if (
        mucDaChon.hoSo.nguon.some(
          (s) => !current.some((n) => n.ghiChuId === s.ghiChuId && n.phienBan === s.phienBan),
        )
      ) {
        setLoi('Nguồn đã thay đổi. Hãy tổng hợp lại trong Sổ thư ký.')
        return
      }
      if (form.isConnected && onChen(form, preview, mucDaChon.ketQuaAiId))
        setThongBao('Đã chèn vào bản nháp. Kiểm tra và lưu biên bản.')
    } catch (err) {
      setLoi(err.message)
    } finally {
      setDangXuLy(false)
    }
  }
  return (
    <section className="space-y-3 min-w-0 text-sm">
      <p className="text-xs">
        Dùng bản tổng hợp đã lưu, không gọi lại Gemini. Nội dung phân công chỉ là văn bản tham khảo.
      </p>
      <button type="button" className="em-action" disabled={dangXuLy || disabled} onClick={load}>
        {dangXuLy ? 'Đang kiểm tra…' : 'Tải bản tổng hợp từ Sổ thư ký'}
      </button>
      {loi && (
        <p role="alert" className="text-rose-700">
          {loi}
        </p>
      )}
      {thongBao && <p role="status">{thongBao}</p>}
      {ghiChu && lichSu.length === 0 && <p>Chưa có bản tổng hợp Gemini.</p>}
      {k && (
        <>
          <label className="block">
            Bản tổng hợp
            <select
              className="block w-full border rounded p-2 bg-transparent"
              value={mucDaChon.ketQuaAiId}
              disabled={dangXuLy}
              onChange={(e) => choose(lichSu.find((h) => String(h.ketQuaAiId) === e.target.value))}
            >
              {lichSu.map((h) => (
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
                disabled={dangXuLy || !(id === 'nhiemVu' ? nhiemVu.length : k[id]?.length)}
                checked={cacPhan.includes(id)}
                onChange={(e) =>
                  setCacPhan((old) =>
                    e.target.checked ? [...old, id] : old.filter((x) => x !== id),
                  )
                }
              />
              {label}
            </label>
          ))}
          {cacPhan.includes('nhiemVu') &&
            nhiemVu.map((n, i) => (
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
                      disabled={dangXuLy}
                      rows={f === 'noiDung' ? 3 : 1}
                      className="block w-full border rounded p-1 bg-transparent"
                      value={n[f] ?? ''}
                      onChange={(e) =>
                        setNhiemVu((old) =>
                          old.map((x, j) => (j === i ? { ...x, [f]: e.target.value } : x)),
                        )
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
            {mucDaChon.hoSo.nguon.map((n) => 'GC-' + n.ghiChuId + ' V' + n.phienBan).join(', ')}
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
            disabled={disabled || dangXuLy || stale || !preview}
            onClick={insert}
          >
            Chèn vào cuối bản nháp
          </button>
        </>
      )}
    </section>
  )
}
