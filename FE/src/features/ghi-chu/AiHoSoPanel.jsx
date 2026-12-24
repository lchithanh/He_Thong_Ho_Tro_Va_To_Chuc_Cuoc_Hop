import { useCallback, useEffect, useRef, useState } from 'react'
import { aiApi } from '../../api/aiApi.js'
import PhienAmHieuChinh from './PhienAmHieuChinh.jsx'
import GhiAmTrinhDuyet from './GhiAmTrinhDuyet.jsx'
import { buttons, field } from './styles.js'

export default function AiHoSoPanel({ cuocHopId, token, hop, thanhVien = [], onChenGhiChu }) {
  const [recordings, R] = useState([]),
    [transcripts, T] = useState([]),
    [history, H] = useState([])
  const [selected, S] = useState(null),
    [result, K] = useState(null),
    [draft, D] = useState('')
  const [file, F] = useState(null),
    [consent, C] = useState(false),
    [busy, B] = useState(''),
    [error, E] = useState('')
  const [notice, N] = useState('')
  const [filePreview, setFilePreview] = useState('')
  const [errorCode, setErrorCode] = useState('')
  useEffect(() => {
    if (!file) {
      setFilePreview('')
      return
    }
    const url = URL.createObjectURL(file)
    setFilePreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  const [step, setStep] = useState('ghi-am')
  const [resultTab, setResultTab] = useState('tom-tat')
  const [micStatus, setMicStatus] = useState('idle')
  const recordingActive = micStatus !== 'idle'
  const insertRef = useRef(null)
  const [insert, I] = useState(null)
  const nhan = new Set(
    (insert?.text ?? '')
      .split(/\r?\n/)
      .filter((d) => d.includes(':'))
      .map((d) => d.split(':', 1)[0].trim().toLocaleLowerCase('vi')),
  )
  const goiYTen = [
    ...new Set(
      thanhVien.map((n) => n.hoTen).filter((ten) => ten && nhan.has(ten.toLocaleLowerCase('vi'))),
    ),
  ]
  const openInsert = (text, source, metadata) => I({ text, source, metadata })
  useEffect(() => {
    if (insert) insertRef.current?.scrollIntoView({ block: 'nearest' })
  }, [insert?.source])
  const [elapsed, Elapsed] = useState(0)
  useEffect(() => {
    if (!busy) {
      Elapsed(0)
      return
    }
    const start = Date.now()
    Elapsed(0)
    const timer = setInterval(() => Elapsed(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [busy])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => N(''), 5000)
    return () => clearTimeout(t)
  }, [notice])
  const [editing, Edit] = useState(false),
    [original, O] = useState(false)
  const lock = useRef(false),
    alive = useRef(true)
  const p = transcripts.find((x) => x.phienAmId === selected)
  const run = async (label, fn) => {
    if (lock.current) return
    lock.current = true
    B(label)
    E('')
    setErrorCode('')
    N('')
    try {
      await fn()
    } catch (e) {
      if (alive.current) {
        E(e.message)
        setErrorCode(e.code || (e.status === 502 ? 'HTTP_502' : ''))
      }
    } finally {
      lock.current = false
      if (alive.current) B('')
    }
  }
  const refresh = useCallback(async () => {
    const [r, t, h] = await Promise.all([
      aiApi.recordings(cuocHopId, token),
      aiApi.transcripts(cuocHopId, token),
      aiApi.history(cuocHopId, token),
    ])
    if (!alive.current) return
    R(r)
    T(t)
    H(h)
    S((old) => (t.some((x) => x.phienAmId === old) ? old : (t.at(-1)?.phienAmId ?? null)))
    return t
  }, [cuocHopId, token])
  useEffect(() => {
    alive.current = true
    run('Đang tải…', refresh)
    return () => {
      alive.current = false
    }
  }, [cuocHopId, token, refresh])
  const choose = (id) => {
    S(id)
    Edit(false)
    O(false)
    setStep('phien-am')
  }
  const section = (title, items) => (
    <section className="ai-phan-noi-dung space-y-2">
      <h4 className="font-semibold">{title}</h4>
      {items?.filter(Boolean).length ? (
        <ul className="space-y-2">
          {items.filter(Boolean).map((x, i) => (
            <li key={i} className="whitespace-pre-wrap text-sm">
              {x}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-slate-500">Chưa có nội dung.</p>
      )}
    </section>
  )
  const hoSo = result?.hoSo,
    k = hoSo?.ketQua
  const canhBao = (k?.thongTinThieu || []).filter((x) => x.startsWith('[CAN_RA_SOAT]'))
  const doiChieu = hoSo?.doiChieu ?? []
  const canXacNhan = doiChieu.filter((d) => d.trangThai !== 'KHOP').length
  const tenTruong = {
    tongMoiKhiBatDau: 'Số người được mời khi bắt đầu',
    coMatKhiBatDau: 'Số người có mặt khi bắt đầu',
    noiDungCanDoiChieu: 'Thông tin từ phiên âm',
  }
  const tenTrangThai = {
    KHOP: 'Khớp',
    SAI_LECH: 'Sai lệch',
    THIEU_DU_LIEU: 'AI thiếu dữ liệu',
    KHONG_CO_NGUON: 'Thiếu nguồn hệ thống',
    CAN_XAC_NHAN: 'Cần xác nhận',
  }
  const buoc = [
    ['ghi-am', 'Ghi âm', recordings.length],
    ['phien-am', 'Phiên âm', transcripts.length],
    ['ket-qua', 'Phân tích', k ? 1 : 0],
    ['lich-su', 'Lịch sử', history.length],
  ]
  return (
    <div className="ai-ho-so space-y-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
          AI hỗ trợ ghi chú, không thay thế kết luận chính thức.
        </p>
        <button
          type="button"
          className={buttons.secondary + ' !min-h-8 !text-xs'}
          disabled={!!busy || recordingActive}
          onClick={() => run('Đang tải…', refresh)}
        >
          Tải lại
        </button>
      </div>
      <nav className="ai-buoc" aria-label="Hồ sơ AI">
        {buoc.map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            aria-pressed={step === id}
            disabled={(recordingActive || editing) && id !== step}
            onClick={() => setStep(id)}
          >
            <span>{label}</span>
            <small>{count}</small>
          </button>
        ))}
      </nav>
      {editing && (
        <p role="status" className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
          Lưu hoặc hủy bản hiệu chỉnh trước khi chuyển mục.
        </p>
      )}
      {recordingActive && (
        <p role="status" className="text-xs text-rose-700 phong-toi:text-phong-do">
          Đang ghi âm hoặc xin quyền nguồn âm thanh. Kết thúc ghi âm trước khi chuyển mục.
        </p>
      )}
      {notice && (
        <div
          role="status"
          className="fixed right-5 top-20 z-50 max-w-sm rounded-lg border border-teal-200 bg-white p-4 text-teal-800 shadow-lg"
        >
          <strong>{notice}</strong>
          <button type="button" className="ml-3" aria-label="Đóng thông báo" onClick={() => N('')}>
            ×
          </button>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 p-3 text-rose-700 phong-toi:text-phong-do"
        >
          <strong>{error}</strong>
          {[
            'AI_RESPONSE_INVALID',
            'AI_RESPONSE_EMPTY',
            'HTTP_502',
            'AI_PROVIDER_UNAVAILABLE',
            'AI_CONNECTION',
          ].includes(errorCode) && (
            <p className="mt-2 text-xs">
              Nếu file nghe được nhưng phiên âm thất bại, kiểm tra log Backend (model, mã HTTP
              Gemini, finishReason). Nếu file im lặng, chọn lại nguồn Meet và bật chia sẻ âm thanh.
              Không cần tải lại file đã lưu để thử phiên âm lại.
            </p>
          )}
        </div>
      )}
      {busy && (
        <div
          role="status"
          className="sticky top-0 z-10 rounded-lg border border-teal-300 bg-white phong-toi:bg-phong-nen p-3 shadow-sm space-y-2"
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-5 w-5 shrink-0 rounded-full border-2 border-teal-200 border-t-teal-600 motion-safe:animate-spin"
            />
            <strong className="flex-1">{busy}</strong>
            <span className="tabular-nums text-xs">
              {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
            </span>
          </div>
          <div aria-hidden="true" className="em-wait-track" />
          <p className="text-xs text-slate-500">
            {busy.includes('Gemini')
              ? 'Đang chờ phản hồi Gemini. Vui lòng không đóng panel.'
              : 'Đang xử lý yêu cầu, vui lòng chờ.'}
          </p>
        </div>
      )}
      <section hidden={step !== 'ghi-am'} className="space-y-3">
        <h4 className="font-semibold">Bản ghi âm</h4>
        <GhiAmTrinhDuyet
          disabled={!!busy || hop?.trangThai !== 'DANG_DIEN_RA'}
          onStatusChange={setMicStatus}
          onFile={(f) => {
            F(f)
            C(false)
          }}
        />
        {file && (
          <div className="rounded-lg border p-3 space-y-2">
            <p className="font-medium break-all">Tệp đã chọn: {file.name}</p>
            <p className="text-xs opacity-75">
              Nghe thử bản ghi để xác nhận có tiếng người tham dự.
            </p>
            {filePreview && (
              <audio controls preload="metadata" src={filePreview} className="w-full" />
            )}
          </div>
        )}
        <input
          type="file"
          accept="audio/*,.m4a,.webm"
          disabled={!!busy || recordingActive}
          onChange={(e) => {
            F(e.target.files?.[0] ?? null)
            C(false)
          }}
        />
        <label className="flex gap-2">
          <input type="checkbox" checked={consent} onChange={(e) => C(e.target.checked)} /> Tôi xác
          nhận có quyền và đồng ý gửi âm thanh đến Gemini.
        </label>
        <button
          type="button"
          className={buttons.primary}
          disabled={!!busy || recordingActive || !file || !consent || file.size > 10485760}
          onClick={() =>
            run('Đang tải âm thanh…', async () => {
              await aiApi.upload(cuocHopId, token, file)
              F(null)
              C(false)
              await refresh()
              N('Đã tải bản ghi âm')
            })
          }
        >
          Tải bản ghi (tối đa 10 MB)
        </button>
        {file?.size > 10485760 && <p role="alert">Tệp vượt quá 10 MB.</p>}
        {recordings.map((r) => (
          <div key={r.ghiAmId} className="flex flex-wrap items-center gap-2 border p-2">
            <span className="min-w-0 flex-1 break-all">{r.tenFile}</span>
            <button
              type="button"
              className={buttons.secondary}
              disabled={
                !!busy || recordingActive || transcripts.some((t) => t.ghiAmId === r.ghiAmId)
              }
              onClick={() =>
                run('Gemini đang phiên âm…', async () => {
                  await aiApi.transcribe(cuocHopId, token, r.ghiAmId)
                  const list = await refresh()
                  const next = list?.find((t) => t.ghiAmId === r.ghiAmId)
                  if (next) choose(next.phienAmId)
                  N('Phiên âm thành công. Hãy kiểm tra nội dung.')
                })
              }
            >
              {transcripts.some((t) => t.ghiAmId === r.ghiAmId) ? 'Đã phiên âm' : 'Phiên âm'}
            </button>
          </div>
        ))}
      </section>
      <section hidden={step !== 'phien-am'} className="space-y-3">
        <h4 className="font-semibold">Phiên âm</h4>
        {!transcripts.length && (
          <p className="text-sm text-slate-500">
            Chưa có phiên âm. Tải bản ghi và phiên âm ở mục Ghi âm.
          </p>
        )}
        <select
          className={field}
          value={selected ?? ''}
          disabled={!!busy || editing}
          onChange={(e) => choose(Number(e.target.value))}
        >
          <option value="" disabled>
            Chọn phiên âm
          </option>
          {transcripts.map((t) => (
            <option key={t.phienAmId} value={t.phienAmId}>
              #{t.phienAmId} · V{t.phienBan}
            </option>
          ))}
        </select>
        {step === 'phien-am' && p && (
          <>
            <p className="text-xs text-teal-700">
              Phiên âm #{p.phienAmId} · V{p.phienBan} · Đã lưu
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={original}
                className={original ? buttons.primary : buttons.secondary}
                disabled={editing}
                onClick={() => O(true)}
              >
                Bản gốc
              </button>
              <button
                type="button"
                aria-pressed={!original}
                className={!original ? buttons.primary : buttons.secondary}
                disabled={editing}
                onClick={() => O(false)}
              >
                Bản hiện tại
              </button>
            </div>
            {editing ? (
              <>
                <textarea
                  className={field}
                  rows={8}
                  maxLength={200000}
                  value={draft}
                  onChange={(e) => D(e.target.value)}
                />
                <div className="space-y-1">
                  <h5 className="text-xs font-semibold">Xem trước phần hiệu chỉnh</h5>
                  <PhienAmHieuChinh goc={p.noiDungGoc} hienTai={draft} />
                </div>
                <button
                  type="button"
                  className={buttons.primary}
                  disabled={!!busy || !draft.trim()}
                  onClick={() =>
                    run('Đang lưu…', async () => {
                      await aiApi.edit(cuocHopId, token, p.phienAmId, p.phienBan, draft)
                      await refresh()
                      Edit(false)
                      O(false)
                      N('Đã lưu hiệu chỉnh')
                    })
                  }
                >
                  Lưu hiệu chỉnh
                </button>
                <button type="button" disabled={!!busy} onClick={() => Edit(false)}>
                  Hủy
                </button>
              </>
            ) : (
              <>
                {!original && p.noiDungHieuChinh ? (
                  <PhienAmHieuChinh goc={p.noiDungGoc} hienTai={p.noiDungHieuChinh} />
                ) : (
                  <p className="max-h-72 overflow-auto whitespace-pre-wrap break-words border p-2">
                    {p.noiDungGoc}
                  </p>
                )}
                <button
                  type="button"
                  className={buttons.secondary}
                  disabled={!!busy}
                  onClick={() => {
                    D(p.noiDungHieuChinh || p.noiDungGoc)
                    Edit(true)
                  }}
                >
                  Hiệu chỉnh
                </button>
                <button
                  type="button"
                  className={buttons.secondary}
                  disabled={!!busy}
                  onClick={() =>
                    run('Đang sao chép…', async () => {
                      await navigator.clipboard.writeText(
                        original ? p.noiDungGoc : p.noiDungHieuChinh || p.noiDungGoc,
                      )
                      N('Đã sao chép phiên âm')
                    })
                  }
                >
                  Sao chép
                </button>
                {onChenGhiChu && (
                  <button
                    type="button"
                    className={buttons.secondary}
                    disabled={!!busy}
                    onClick={() => {
                      openInsert(
                        original ? p.noiDungGoc : p.noiDungHieuChinh || p.noiDungGoc,
                        `Phiên âm #${p.phienAmId} · ${original ? 'Bản gốc' : 'V' + p.phienBan}`,
                        {
                          phienAmId: p.phienAmId,
                          phienBan: original ? 1 : p.phienBan,
                          ketQuaAiId: null,
                          loai: original ? 'BAN_GOC' : 'PHIEN_AM',
                        },
                      )
                    }}
                  >
                    Chèn vào ghi chú
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              className={buttons.primary}
              disabled={
                !!busy ||
                editing ||
                recordingActive ||
                !['DA_KET_THUC', 'DANG_DIEN_RA'].includes(hop?.trangThai)
              }
              onClick={() => {
                if (window.confirm('Đồng ý gửi phiên âm đến Gemini để phân tích?'))
                  run('Gemini đang phân tích…', async () => {
                    K(await aiApi.analyze(cuocHopId, token, p.phienAmId, p.phienBan))
                    setStep('ket-qua')
                    setResultTab('tom-tat')
                    H(await aiApi.history(cuocHopId, token))
                    N('Phân tích hoàn tất')
                  })
              }}
            >
              {hop?.trangThai === 'DANG_DIEN_RA' ? 'Phân tích tạm thời' : 'Phân tích cuộc họp'}
            </button>
          </>
        )}
      </section>
      <section hidden={step !== 'ket-qua'} className="space-y-3">
        {!k && (
          <div className="ai-phan-noi-dung">
            <h4 className="font-semibold">Chưa có kết quả phân tích</h4>
            <p className="mt-1 text-xs text-slate-500">
              Chọn phiên âm để phân tích hoặc mở kết quả đã lưu trong lịch sử.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={buttons.primary} onClick={() => setStep('phien-am')}>
                Chọn phiên âm
              </button>
              <button
                type="button"
                className={buttons.secondary}
                onClick={() => setStep('lich-su')}
              >
                Xem lịch sử
              </button>
            </div>
          </div>
        )}
        {step === 'ket-qua' && k && (
          <div className="space-y-3">
            <div className="ai-phan-noi-dung">
              <strong>
                {hoSo.cheDoPhanTich === 'TAM_THOI'
                  ? 'Phân tích tạm thời'
                  : hoSo.cheDoPhanTich === 'SAU_HOP'
                    ? 'Phân tích sau cuộc họp'
                    : 'Phân tích đã lưu'}
              </strong>
              <p className="mt-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                {hoSo.model} · Phiên âm #{hoSo.phienAmId} V{hoSo.phienBan}
              </p>
              {transcripts.find((t) => t.phienAmId === hoSo.phienAmId)?.phienBan !==
                hoSo.phienBan && (
                <p role="alert" className="mt-2 text-amber-700 phong-toi:text-phong-vang">
                  Kết quả không còn khớp phiên bản phiên âm hiện tại.
                </p>
              )}
            </div>
            <div className="ai-ra-soat" role="status">
              <strong>
                {canXacNhan || canhBao.length
                  ? 'Cần rà soát trước khi sử dụng'
                  : 'Kết quả chỉ dùng tham khảo'}
              </strong>
              <p className="text-xs">
                {canXacNhan} mục đối chiếu chưa xác nhận · {canhBao.length} cảnh báo AI. Kết quả bỏ
                phiếu lấy từ hệ thống, không lấy từ lời phiên âm.
              </p>
              {!!(canXacNhan || canhBao.length) && (
                <button
                  type="button"
                  className="text-xs font-semibold underline"
                  onClick={() => setResultTab('doi-chieu')}
                >
                  Xem mục cần rà soát
                </button>
              )}
            </div>
            <nav className="ai-buoc ai-ket-qua-tabs" aria-label="Nội dung phân tích">
              {[
                ['tom-tat', 'Tổng hợp'],
                ['doi-chieu', 'Đối chiếu'],
                ['nhiem-vu', 'Ghi nhận công việc'],
              ].map(([id, label]) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={resultTab === id}
                  onClick={() => setResultTab(id)}
                >
                  {label}
                </button>
              ))}
            </nav>
            {resultTab === 'tom-tat' && onChenGhiChu && (
              <div className="flex flex-wrap gap-2">
                {[
                  ['Tóm tắt', k.tomTat],
                  ['Thảo luận', k.thaoLuan?.join('\n')],
                  ['Kết luận dự kiến', k.quyetDinhDuKien?.join('\n')],
                  [
                    'Nhiệm vụ',
                    k.nhiemVu
                      ?.map((n) => [n.noiDung, n.phuTrach, n.thoiHan].filter(Boolean).join(' · '))
                      .join('\n'),
                  ],
                ]
                  .filter(([, v]) => v?.trim())
                  .map(([label, value]) => (
                    <button
                      key={label}
                      type="button"
                      className={buttons.secondary}
                      disabled={!!busy || editing}
                      onClick={() =>
                        openInsert(
                          value,
                          'AI · ' + label + ' · Phiên âm #' + hoSo.phienAmId + ' V' + hoSo.phienBan,
                          {
                            phienAmId: hoSo.phienAmId,
                            phienBan: hoSo.phienBan,
                            ketQuaAiId: result.ketQuaAiId,
                            loai: {
                              'Tóm tắt': 'TOM_TAT',
                              'Thảo luận': 'THAO_LUAN',
                              'Kết luận dự kiến': 'KET_LUAN_DU_KIEN',
                              'Nhiệm vụ': 'NHIEM_VU',
                            }[label],
                          },
                        )
                      }
                    >
                      Chèn {label === 'Nhiệm vụ' ? 'công việc được nhắc' : label.toLowerCase()}
                    </button>
                  ))}
              </div>
            )}
            {resultTab === 'tom-tat' && (
              <div className="space-y-3">
                {section('Tóm tắt', [k.tomTat])}
                {section('Thảo luận', k.thaoLuan)}
                {section('Kết luận dự kiến', k.quyetDinhDuKien)}
                {section('Vấn đề tồn đọng', k.vanDeTonDong)}
              </div>
            )}
            {resultTab === 'nhiem-vu' && (
              <section className="space-y-2">
                <h4 className="font-semibold">Công việc được nhắc trong phiên âm</h4>
                <p className="text-xs text-slate-500">
                  Chỉ là nội dung tham khảo để ghi chú, không tạo giao việc trên hệ thống.
                </p>
                {!k.nhiemVu?.length && <p>Chưa có nội dung.</p>}
                {k.nhiemVu?.map((n, i) => (
                  <div key={i} className="ai-phan-noi-dung">
                    <strong className="font-medium">{n.noiDung}</strong>
                    <p className="mt-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                      {n.phuTrach || 'Chưa xác định'} · {n.thoiHan || 'Chưa xác định thời hạn'}
                    </p>
                  </div>
                ))}
              </section>
            )}
            {resultTab === 'doi-chieu' && (
              <div className="space-y-3">
                {canhBao.length > 0 && (
                  <section className="ai-ra-soat">
                    <strong>Cảnh báo từ AI</strong>
                    <ul className="list-disc space-y-1 pl-4">
                      {canhBao.map((x, i) => (
                        <li key={i}>{x.replace(/^\[CAN_RA_SOAT\]\s*/, '')}</li>
                      ))}
                    </ul>
                  </section>
                )}
                {section(
                  'Thông tin thiếu',
                  (k.thongTinThieu ?? []).filter((x) => !x.startsWith('[CAN_RA_SOAT]')),
                )}
                <h4 className="font-semibold">Đối chiếu dữ liệu</h4>
                {doiChieu.length === 0 && (
                  <p className="text-xs text-slate-500">Không có mục đối chiếu đã lưu.</p>
                )}
                {doiChieu.map((d, i) => (
                  <article key={i} className="ai-phan-noi-dung space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <strong>{tenTruong[d.truong] ?? d.truong}</strong>
                      <span
                        className={
                          'ai-trang-thai ' +
                          (d.trangThai === 'KHOP'
                            ? 'ai-khop'
                            : d.trangThai === 'SAI_LECH'
                              ? 'ai-sai-lech'
                              : 'ai-can-xac-nhan')
                        }
                      >
                        {tenTrangThai[d.trangThai] ?? d.trangThai}
                      </span>
                    </div>
                    <div className="ai-doi-chieu">
                      <div>
                        <h5>AI / phiên âm</h5>
                        <p className="whitespace-pre-wrap">{d.ai ?? 'Chưa có'}</p>
                      </div>
                      <div>
                        <h5>Dữ liệu hệ thống</h5>
                        <p className="whitespace-pre-wrap">{d.heThong ?? 'Chưa có'}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
      {insert && (
        <div
          ref={insertRef}
          role="dialog"
          aria-label="Chọn nội dung chèn"
          className="rounded-lg border border-teal-400 p-3 space-y-2"
        >
          <h4 className="font-semibold">Chọn nội dung chèn vào ghi chú</h4>
          <p className="text-xs">{insert.source}</p>
          <p className="text-xs text-amber-700">
            Kiểm tra và xóa phần không liên quan. Nội dung AI không tự động trở thành kết luận của
            chủ trì.
          </p>
          <textarea
            className={field}
            rows={6}
            value={insert.text}
            onChange={(e) => I((old) => ({ ...old, text: e.target.value }))}
          />
          {!!goiYTen.length && (
            <label className="block text-xs">
              Người phát biểu theo nhãn trong văn bản
              <select
                className={field}
                value={goiYTen.includes(insert.ten) ? insert.ten : ''}
                onChange={(e) => I((old) => ({ ...old, ten: e.target.value }))}
              >
                <option value="">Giữ người đang chọn</option>
                {goiYTen.map((ten) => (
                  <option key={ten}>{ten}</option>
                ))}
              </select>
            </label>
          )}
          <p className="text-xs">{insert.text.length}/4000 ký tự tối đa mỗi ghi chú</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={buttons.primary}
              disabled={!!busy || !insert.text.trim() || insert.text.length > 4000 || !onChenGhiChu}
              onClick={() => {
                if (
                  onChenGhiChu(
                    insert.text.trim(),
                    insert.metadata,
                    goiYTen.includes(insert.ten) ? insert.ten : '',
                  ) === false
                ) {
                  E(
                    'Nội dung sau khi chèn vượt 4000 ký tự. Hãy rút gọn hoặc lưu ghi chú đang soạn trước.',
                  )
                  return
                }
                I(null)
                E('')
                N('Đã chèn vào ô ghi chú. Kiểm tra trước khi lưu.')
              }}
            >
              Xác nhận chèn
            </button>
            <button type="button" className={buttons.secondary} onClick={() => I(null)}>
              Hủy
            </button>
          </div>
        </div>
      )}
      <section hidden={step !== 'lich-su'} className="space-y-2">
        <h4 className="font-semibold">Lịch sử phân tích (20 gần nhất)</h4>
        {!history.length && <p className="text-xs text-slate-500">Chưa có phân tích đã lưu.</p>}
        {history.map((h) => (
          <button
            type="button"
            key={h.ketQuaAiId}
            className="ai-history-row"
            disabled={!!busy}
            onClick={() =>
              run('Đang đọc hồ sơ…', async () => {
                K(await aiApi.detail(cuocHopId, token, h.ketQuaAiId))
                setStep('ket-qua')
                setResultTab('tom-tat')
              })
            }
          >
            <strong>Phân tích #{h.ketQuaAiId}</strong>
            <small>
              {h.thoiGianKetThuc
                ? new Date(h.thoiGianKetThuc).toLocaleString('vi-VN')
                : 'Chưa có thời gian'}
            </small>
          </button>
        ))}
      </section>
    </div>
  )
}
