import { aiApi } from '../../api/aiApi.js'
import GhiAmTrinhDuyet from './GhiAmTrinhDuyet.jsx'
import { buttons } from './styles.js'

export function BuocGhiAm({
  buocHienTai,
  dangXuLy,
  hop,
  setMicStatus,
  setTepGhiAm,
  setDongYGuiAI,
  tepGhiAm,
  filePreview,
  dangGhiAm,
  dongYGuiAI,
  thucHienTacVu,
  cuocHopId,
  token,
  taiLaiDuLieu,
  setThongBao,
  danhSachGhiAm,
  danhSachPhienAm,
  chonPhienAm,
}) {
  return (
    <section hidden={buocHienTai !== 'ghi-am'} className="space-y-3">
      <h4 className="font-semibold">Bản ghi âm</h4>
      <GhiAmTrinhDuyet
        disabled={!!dangXuLy || hop?.trangThai !== 'DANG_DIEN_RA'}
        onStatusChange={setMicStatus}
        onFile={(f) => {
          setTepGhiAm(f)
          setDongYGuiAI(false)
        }}
      />
      {tepGhiAm && (
        <div className="rounded-lg border p-3 space-y-2">
          <p className="font-medium break-all">Tệp đã chọn: {tepGhiAm.name}</p>
          <p className="text-xs opacity-75">Nghe thử bản ghi để xác nhận có tiếng người tham dự.</p>
          {filePreview && (
            <audio controls preload="metadata" src={filePreview} className="w-full" />
          )}
        </div>
      )}
      <input
        type="file"
        accept="audio/*,.m4a,.webm"
        disabled={!!dangXuLy || dangGhiAm}
        onChange={(e) => {
          setTepGhiAm(e.target.files?.[0] ?? null)
          setDongYGuiAI(false)
        }}
      />
      <label className="flex gap-2">
        <input
          type="checkbox"
          checked={dongYGuiAI}
          onChange={(e) => setDongYGuiAI(e.target.checked)}
        />{' '}
        Tôi xác nhận có quyền và đồng ý gửi âm thanh đến Gemini.
      </label>
      <button
        type="button"
        className={buttons.primary}
        disabled={!!dangXuLy || dangGhiAm || !tepGhiAm || !dongYGuiAI || tepGhiAm.size > 10485760}
        onClick={() =>
          thucHienTacVu('Đang tải âm thanh…', async () => {
            await aiApi.upload(cuocHopId, token, tepGhiAm)
            setTepGhiAm(null)
            setDongYGuiAI(false)
            await taiLaiDuLieu()
            setThongBao('Đã tải bản ghi âm')
          })
        }
      >
        Tải bản ghi (tối đa 10 MB)
      </button>
      {tepGhiAm?.size > 10485760 && <p role="alert">Tệp vượt quá 10 MB.</p>}
      {danhSachGhiAm.map((r) => (
        <div key={r.ghiAmId} className="flex flex-wrap items-center gap-2 border p-2">
          <span className="min-w-0 flex-1 break-all">{r.tenFile}</span>
          <button
            type="button"
            className={buttons.secondary}
            disabled={
              !!dangXuLy || dangGhiAm || danhSachPhienAm.some((t) => t.ghiAmId === r.ghiAmId)
            }
            onClick={() =>
              thucHienTacVu('Gemini đang phiên âm…', async () => {
                await aiApi.transcribe(cuocHopId, token, r.ghiAmId)
                const list = await taiLaiDuLieu()
                const next = list?.find((t) => t.ghiAmId === r.ghiAmId)
                if (next) chonPhienAm(next.phienAmId)
                setThongBao('Phiên âm thành công. Hãy kiểm tra nội dung.')
              })
            }
          >
            {danhSachPhienAm.some((t) => t.ghiAmId === r.ghiAmId) ? 'Đã phiên âm' : 'Phiên âm'}
          </button>
        </div>
      ))}
    </section>
  )
}
