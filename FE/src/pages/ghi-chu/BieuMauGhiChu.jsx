import { buttons, field } from '../../features/ghi-chu/styles.js'
import ThanhChonNguoi from '../../features/ghi-chu/ThanhChonNguoi.jsx'
import Send from 'lucide-react/dist/esm/icons/send.mjs'
import Mic from 'lucide-react/dist/esm/icons/mic.mjs'
import Keyboard from 'lucide-react/dist/esm/icons/keyboard.mjs'

export function BieuMauGhiChu({
  ghi,
  chot,
  sanSang,
  doiChot,
  troGiup,
  setTroGiup,
  ds,
  nguoiDangGhi,
  doiNguoi,
  oNhap,
  noiDung,
  setNoiDung,
  setNguonAi,
  setMucCongCu,
  dangXuLy,
  loiNhap,
  nhap,
  setChot,
  focusNhap,
  nguonAi,
  loiLuu,
  banXoa,
  hoanTac,
  thongBao,
}) {
  return (
    <form
      onSubmit={ghi}
      className="shrink-0 space-y-2 border-b border-slate-200 p-3 phong-toi:border-phong-vien sm:px-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div
          role="group"
          aria-label="Loại ghi chú"
          className="flex items-center gap-1 text-xs font-semibold"
        >
          {[false, true].map((v) => (
            <button
              key={String(v)}
              type="button"
              aria-pressed={chot === v}
              disabled={!sanSang}
              className={
                'border px-3 py-1.5 ' +
                (chot === v
                  ? v
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc'
                    : 'border-teal-600 bg-teal-50 text-teal-800 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh'
                  : 'border-transparent text-slate-500 phong-toi:text-phong-chu-phu')
              }
              onClick={() => doiChot(v)}
            >
              {v ? 'Kết luận của chủ trì' : 'Ý kiến đóng góp'}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-expanded={troGiup}
          className="flex items-center gap-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu"
          onClick={() => setTroGiup((v) => !v)}
        >
          <Keyboard size={15} /> Phím tắt
        </button>
      </div>
      <ThanhChonNguoi
        thanhVien={ds}
        nguoi={nguoiDangGhi}
        onChange={doiNguoi}
        disabled={!sanSang}
        chot={chot}
      />
      <div
        className={
          'border bg-white phong-toi:bg-phong-mat ' +
          (chot ? 'border-emerald-500' : 'border-slate-300 phong-toi:border-phong-vien')
        }
      >
        <textarea
          aria-keyshortcuts="Enter Control+Enter Meta+Enter"
          ref={oNhap}
          aria-label={chot ? 'Nội dung chủ trì chốt' : 'Nội dung ghi chú'}
          rows={5}
          maxLength={4000}
          value={noiDung}
          disabled={!sanSang}
          onChange={(e) => {
            setNoiDung(e.target.value)
            if (!e.target.value.trim()) setNguonAi([])
          }}
          placeholder={
            chot
              ? 'Ghi quyết định thực tế của chủ trì…'
              : 'Nhập nội dung phát biểu hoặc kết luận cuộc họp…'
          }
          className={
            field +
            ' !border-0 !bg-transparent !shadow-none !text-base min-w-0 min-h-24 max-h-60 resize-y focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600'
          }
        />
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-2 py-1.5 phong-toi:border-phong-vien">
          <span
            className={
              'text-xs tabular-nums ' +
              (noiDung.length >= 3800 ? 'text-amber-700' : 'text-slate-500')
            }
          >
            {noiDung.length}/4000
          </span>
          <button
            type="button"
            disabled={!sanSang}
            className={buttons.secondary + ' !min-h-8 !px-2 !text-xs'}
            onClick={() => setMucCongCu('ai')}
          >
            <Mic size={16} /> Ghi âm &amp; phiên âm
          </button>
          <span className="flex-1" />
          <button
            type="submit"
            disabled={!sanSang || !noiDung.trim()}
            className={buttons.primary + ' !min-h-8 !px-3'}
          >
            <Send size={15} />
            {dangXuLy ? 'Đang xử lý…' : 'Ghi nhận'}
          </button>
        </div>
      </div>
      {noiDung.trim() && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            role="status"
            className={
              loiNhap
                ? 'text-amber-700 phong-toi:text-phong-vang'
                : 'text-teal-700 phong-toi:text-phong-luc'
            }
          >
            {loiNhap
              ? 'Không lưu được nháp trên trình duyệt'
              : nhap?.noiDung === noiDung
                ? 'Đã khôi phục nháp trong tab này'
                : 'Đã lưu nháp trong tab này'}{' '}
            · Chưa ghi vào sổ
          </span>
          <button
            type="button"
            disabled={!sanSang}
            className="underline"
            onClick={() => {
              if (window.confirm('Xóa nội dung chưa ghi nhận trong ô nhập?')) {
                setNoiDung('')
                setNguonAi([])
                setChot(false)
                focusNhap()
              }
            }}
          >
            Bỏ nháp
          </button>
        </div>
      )}
      {nguonAi.length > 0 && (
        <div className="rounded border border-teal-300 p-2 text-xs space-y-1">
          <strong>Nguồn hỗ trợ AI ({nguonAi.length})</strong>
          {nguonAi.map((n, i) => (
            <div key={i}>
              Phiên âm #{n.phienAmId} V{n.phienBan}
              {n.ketQuaAiId ? ' · Phân tích #' + n.ketQuaAiId : ''} · {n.loai}{' '}
              <button
                type="button"
                className="underline"
                onClick={() => setNguonAi((old) => old.filter((_, j) => i !== j))}
              >
                Bỏ liên kết
              </button>
            </div>
          ))}
          <p>Nguồn tham khảo, không chứng minh nội dung ghi chú trùng khớp AI.</p>
        </div>
      )}
      {troGiup && (
        <div className="space-y-1 border-l-2 border-teal-500 px-2 py-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">
          <p>
            Mở Ghi âm & AI để ghi âm bằng microphone, nghe lại và gửi Gemini phiên âm. Kiểm tra văn
            bản trước khi ghi nhận.
          </p>
          <p>
            Enter ghi · Shift+Enter xuống dòng · Alt+1–9 đổi người · Ctrl+Shift+D đổi loại ghi chú.
          </p>
        </div>
      )}
      {loiLuu && (
        <p role="alert" className="text-xs text-rose-700 phong-toi:text-phong-do">
          {loiLuu}
        </p>
      )}
      {banXoa && (
        <p role="status" className="text-xs">
          Sẽ xóa ghi chú sau 6 giây khi không có thao tác lưu.{' '}
          <button type="button" className="font-bold underline" onClick={hoanTac}>
            Hoàn tác
          </button>
        </p>
      )}
      {!banXoa && thongBao && (
        <p role="status" className="text-xs text-emerald-700 phong-toi:text-phong-luc">
          {thongBao}
        </p>
      )}
    </form>
  )
}
