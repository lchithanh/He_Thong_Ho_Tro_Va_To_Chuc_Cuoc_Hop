import SongGhiAm from './SongGhiAm.jsx'
import { useEffect, useRef, useState } from 'react'
import { buttons } from './styles.js'
import { tuyChonChiaSe, kiemTraNguonChiaSe, tenNguonGhiAm } from './nguonGhiAm.js'

const LIMIT = 10 * 1024 * 1024
function stopTracks(stream) {
  if (!stream) return
  for (const track of stream.getTracks()) track.stop()
}
export default function GhiAmTrinhDuyet({ disabled, onFile, onStatusChange }) {
  const [trangThai, setTrangThai] = useState('idle')
  const [dongYGuiAI, setDongYGuiAI] = useState(false)
  const [loi, setLoi] = useState('')
  const [source, setSource] = useState('mic')
  const [mic, setMic] = useState(null)
  const [themMicro, setThemMicro] = useState(false)
  const [signal, setSignal] = useState('')
  const [review, setReview] = useState('')
  const rec = useRef(null),
    alive = useRef(true),
    starting = useRef(false)
  const resources = useRef([]),
    context = useRef(null),
    timer = useRef(null),
    meter = useRef(null)
  useEffect(() => {
    onStatusChange?.(trangThai)
  }, [trangThai, onStatusChange])
  const release = () => {
    clearTimeout(timer.current)
    clearInterval(meter.current)
    for (const stream of resources.current) stopTracks(stream)
    resources.current = []
    const ctx = context.current
    context.current = null
    if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {})
  }
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      const r = rec.current
      if (r && r.state !== 'inactive') {
        r.onstop = null
        r.stop()
      }
      release()
    }
  }, [])
  useEffect(() => {
    if (trangThai === 'idle') return
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [trangThai])

  async function start() {
    if (disabled || !dongYGuiAI || trangThai !== 'idle' || starting.current) return
    starting.current = true
    setLoi('')
    setReview('')
    setSignal('')
    setTrangThai('requesting')
    try {
      if (!window.MediaRecorder) throw Error('Trình duyệt không hỗ trợ ghi âm.')
      const media = navigator.mediaDevices
      if (!media) throw Error('Cần HTTPS hoặc localhost để ghi âm.')
      let tab, micStream
      if (source !== 'mic') {
        if (!media.getDisplayMedia)
          throw Error(
            'Trình duyệt không hỗ trợ thu âm nguồn chia sẻ. Hãy dùng Edge/Chrome trên máy tính.',
          )
        // Request the picker in the click handler. Keep its video track only to
        // maintain sharing; MediaRecorder receives audio tracks exclusively.
        tab = await media.getDisplayMedia(tuyChonChiaSe(source))
        if (!alive.current) {
          stopTracks(tab)
          return
        }
        resources.current.push(tab)
        kiemTraNguonChiaSe(tab, source)
      }
      if (source === 'mic' || themMicro) {
        if (!media.getUserMedia) throw Error('Trình duyệt không hỗ trợ microphone.')
        micStream = await media.getUserMedia({ audio: true })
        if (!alive.current) {
          stopTracks(micStream)
          return
        }
        resources.current.push(micStream)
        if (micStream.getAudioTracks()[0]?.readyState !== 'live')
          throw Error('Microphone không khả dụng.')
      }
      if (tab) kiemTraNguonChiaSe(tab, source)
      const streams = [tab, micStream]
        .filter(Boolean)
        .map((s) => new MediaStream(s.getAudioTracks()))
      let audio = streams[0]
      // Mix two independent sources into a single audio track; never connect to speakers.
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (AudioCtx) {
        const ctx = new AudioCtx()
        context.current = ctx
        // Some browsers keep AudioContext suspended until activation; never wait indefinitely.
        let timeout
        try {
          await Promise.race([
            ctx.resume(),
            new Promise((resolve) => {
              timeout = setTimeout(resolve, 2000)
            }),
          ])
        } finally {
          clearTimeout(timeout)
        }
        if (!alive.current) return
        if (streams.length === 2 && ctx.state !== 'running')
          throw Error('Không thể trộn âm thanh. Hãy thử lại hoặc chọn chỉ âm thanh chia sẻ.')
        if (streams.length === 2) {
          const dest = ctx.createMediaStreamDestination()
          for (const s of streams) {
            const gain = ctx.createGain()
            gain.gain.value = 0.5
            ctx.createMediaStreamSource(s).connect(gain).connect(dest)
          }
          audio = dest.stream
          resources.current.push(audio)
        }
      } else if (streams.length === 2) {
        throw Error('Trình duyệt không hỗ trợ trộn microphone và âm thanh chia sẻ.')
      }
      if (
        [tab, micStream]
          .filter(Boolean)
          .some((s) => s.getTracks().some((t) => t.readyState !== 'live'))
      )
        throw Error('Nguồn âm thanh đã bị ngắt. Vui lòng cấp quyền và thử lại.')
      const mime = [
        'audio/webm;codecs=opus',
        'audio/mp4',
        'audio/webm',
        'audio/ogg;codecs=opus',
      ].find((x) => MediaRecorder.isTypeSupported(x))
      if (!mime) throw Error('Không có định dạng ghi âm tương thích.')
      const r = new MediaRecorder(audio, { mimeType: mime, audioBitsPerSecond: 64000 })
      rec.current = r
      const chunks = []
      let size = 0,
        failed = false,
        hasSignal = false,
        samples = 0
      const ctx = context.current
      if (ctx?.state === 'running') {
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 1024
        ctx.createMediaStreamSource(audio).connect(analyser)
        const values = new Float32Array(analyser.fftSize)
        meter.current = setInterval(() => {
          if (r.state !== 'recording') return
          analyser.getFloatTimeDomainData(values)
          samples++
          let tongBinhPhuong = 0
          for (const mau of values) tongBinhPhuong += mau * mau
          const rms = Math.sqrt(tongBinhPhuong / values.length)
          if (rms > 0.003) {
            hasSignal = true
            setSignal('Có tín hiệu âm thanh')
          } else setSignal('Âm thanh đang rất nhỏ hoặc im lặng')
        }, 500)
      } else setSignal('Chưa đo được tín hiệu; hãy nghe lại bản ghi.')
      r.ondataavailable = (e) => {
        if (!e.data.size) return
        size += e.data.size
        if (size <= LIMIT) chunks.push(e.data)
        else {
          failed = true
          if (r.state !== 'inactive') r.stop()
        }
      }
      r.onerror = () => {
        failed = true
        if (r.state !== 'inactive') r.stop()
        else {
          release()
          if (alive.current) {
            setTrangThai('idle')
            setMic(null)
            setLoi('Ghi âm bị gián đoạn.')
          }
        }
      }
      let interrupted = false
      const stop = () => {
        if (r.state !== 'inactive') r.stop()
      }
      const stopOnEnded = () => {
        interrupted = true
        stop()
      }
      // Ending sharing or losing either selected source ends this recording instead of silently dropping it.
      for (const s of [tab, micStream].filter(Boolean))
        for (const track of s.getTracks())
          track.addEventListener('ended', stopOnEnded, { once: true })
      r.onstop = () => {
        release()
        rec.current = null
        if (!alive.current) return
        setMic(null)
        setTrangThai('idle')
        if (failed || !size || size > LIMIT) {
          setLoi('Bản ghi lỗi hoặc vượt 10 MB. Hãy ghi đoạn ngắn hơn.')
          return
        }
        const type = r.mimeType.split(';')[0],
          ext = type === 'audio/mp4' ? 'm4a' : type === 'audio/ogg' ? 'ogg' : 'webm'
        const file = new File(
          chunks,
          'ghi-am-' + tenNguonGhiAm(source, themMicro) + '-' + Date.now() + '.' + ext,
          { type },
        )
        setReview(
          (interrupted ? 'Nguồn âm thanh đã ngắt; đã lưu phần ghi được. ' : '') +
            (samples > 0 && !hasSignal
              ? 'Cảnh báo: chưa phát hiện tín hiệu đủ rõ. Nghe lại và ghi mới nếu không nghe được tiếng.'
              : 'Đã tạo bản ghi. Nghe lại ở mục tệp đã chọn trước khi gửi Gemini.'),
        )
        onFile(file)
      }
      r.start(1000)
      setMic(audio)
      setTrangThai('recording')
      timer.current = setTimeout(stop, 600000)
    } catch (e) {
      release()
      if (alive.current) {
        setLoi(
          e.name === 'NotAllowedError'
            ? 'Bạn chưa cấp quyền ghi âm hoặc chia sẻ nguồn âm thanh. Hãy thử lại và cho phép nguồn âm thanh.'
            : e.message,
        )
        setTrangThai('idle')
      }
    } finally {
      starting.current = false
    }
  }

  return (
    <div className="space-y-3 rounded-xl border p-3">
      <h4 className="font-semibold">Ghi âm trực tiếp</h4>
      <label className="block text-sm font-medium">
        Nguồn âm thanh
        <select
          className="mt-1 block w-full rounded-lg border p-2"
          disabled={disabled || trangThai !== 'idle'}
          value={source}
          onChange={(e) => {
            setSource(e.target.value)
            setLoi('')
          }}
        >
          <option value="mic">Microphone · họp trực tiếp</option>
          <option value="tab">Tab trình duyệt · Google Meet, Teams web…</option>
          <option value="window">Cửa sổ ứng dụng · nếu hỗ trợ âm thanh</option>
          <option value="screen">Âm thanh toàn máy · nếu hỗ trợ</option>
        </select>
      </label>
      <p className="rounded-lg bg-slate-100 p-2 text-xs text-slate-700 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu">
        {source === 'mic'
          ? 'Thu âm từ microphone mặc định của máy (kể cả micro ngoài hoặc tai nghe đã chọn trong hệ điều hành).'
          : source === 'tab'
            ? 'Mở ứng dụng trong tab Edge/Chrome. Chọn tab cần ghi (ví dụ Google Meet) và bật chia sẻ âm thanh của tab.'
            : source === 'window'
              ? 'Chọn đúng cửa sổ ứng dụng và bật chia sẻ âm thanh nếu có. Nếu không có tùy chọn âm thanh, hãy dùng tab hoặc toàn máy.'
              : 'Chọn toàn màn hình và bật chia sẻ âm thanh hệ thống nếu có. Có thể thu cả thông báo và âm thanh ứng dụng khác; hãy tắt các nguồn không liên quan.'}
        {source !== 'mic' && ' Chỉ lưu âm thanh, không ghi hình.'}
      </p>
      {source !== 'mic' && (
        <>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={themMicro}
              disabled={disabled || trangThai !== 'idle'}
              onChange={(e) => setThemMicro(e.target.checked)}
            />{' '}
            Ghi thêm microphone của tôi
          </label>
          {themMicro && (
            <p className="text-xs">
              Ghi cả âm thanh đã chia sẻ và giọng của bạn. Nên dùng tai nghe để tránh thu lặp âm
              thanh loa.
            </p>
          )}
        </>
      )}
      <label className="flex gap-2">
        <input
          type="checkbox"
          checked={dongYGuiAI}
          disabled={trangThai !== 'idle'}
          onChange={(e) => setDongYGuiAI(e.target.checked)}
        />{' '}
        Tôi có quyền ghi âm và đã thông báo cho người tham dự.
      </label>
      <div className="flex flex-wrap gap-2">
        {trangThai === 'idle' ? (
          <button
            type="button"
            className={buttons.primary}
            disabled={disabled || !dongYGuiAI}
            onClick={start}
          >
            Bắt đầu ghi âm
          </button>
        ) : trangThai === 'requesting' ? (
          <span role="status">Đang chờ quyền truy cập nguồn âm thanh…</span>
        ) : (
          <>
            <SongGhiAm stream={mic} tamDung={trangThai === 'paused'} />
            <span role="status">
              {trangThai === 'paused'
                ? 'Tạm dừng'
                : '● Đang ghi âm · ' + (signal || 'Đang kiểm tra tín hiệu')}
            </span>
            <button
              type="button"
              className={buttons.secondary}
              onClick={() => {
                const r = rec.current
                if (r?.state === 'recording') {
                  r.pause()
                  setTrangThai('paused')
                } else if (r?.state === 'paused') {
                  r.resume()
                  setTrangThai('recording')
                }
              }}
            >
              {trangThai === 'paused' ? 'Tiếp tục' : 'Tạm dừng'}
            </button>
            <button
              type="button"
              className={buttons.secondary}
              onClick={() => {
                if (rec.current && rec.current.state !== 'inactive') rec.current.stop()
              }}
            >
              Kết thúc
            </button>
          </>
        )}
      </div>
      <p className="text-xs opacity-75">
        Tự dừng sau 10 phút, tối đa 10 MB. Không đóng panel khi đang ghi. Tiếng nhỏ không đồng nghĩa
        chắc chắn không có lời nói.
      </p>
      {review && (
        <p role="status" className="text-xs text-amber-700 phong-toi:text-phong-vang">
          {review}
        </p>
      )}
      {loi && (
        <p role="alert" className="text-rose-700">
          {loi}
        </p>
      )}
    </div>
  )
}
