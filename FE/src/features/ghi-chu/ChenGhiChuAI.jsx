import { buttons, field } from './styles.js'

export function ChenGhiChuAI({
  insertRef,
  noiDungChen,
  setNoiDungChen,
  goiYTen,
  dangXuLy,
  onChenGhiChu,
  setLoi,
  setThongBao,
}) {
  return (
    <div
      ref={insertRef}
      role="dialog"
      aria-label="Chọn nội dung chèn"
      className="rounded-lg border border-teal-400 p-3 space-y-2"
    >
      <h4 className="font-semibold">Chọn nội dung chèn vào ghi chú</h4>
      <p className="text-xs">{noiDungChen.source}</p>
      <p className="text-xs text-amber-700">
        Kiểm tra và xóa phần không liên quan. Nội dung AI không tự động trở thành kết luận của chủ
        trì.
      </p>
      <textarea
        className={field}
        rows={6}
        value={noiDungChen.text}
        onChange={(e) => setNoiDungChen((old) => ({ ...old, text: e.target.value }))}
      />
      {!!goiYTen.length && (
        <label className="block text-xs">
          Người phát biểu theo nhãn trong văn bản
          <select
            className={field}
            value={goiYTen.includes(noiDungChen.ten) ? noiDungChen.ten : ''}
            onChange={(e) => setNoiDungChen((old) => ({ ...old, ten: e.target.value }))}
          >
            <option value="">Giữ người đang chọn</option>
            {goiYTen.map((ten) => (
              <option key={ten}>{ten}</option>
            ))}
          </select>
        </label>
      )}
      <p className="text-xs">{noiDungChen.text.length}/4000 ký tự tối đa mỗi ghi chú</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={buttons.primary}
          disabled={
            !!dangXuLy ||
            !noiDungChen.text.trim() ||
            noiDungChen.text.length > 4000 ||
            !onChenGhiChu
          }
          onClick={() => {
            if (
              onChenGhiChu(
                noiDungChen.text.trim(),
                noiDungChen.metadata,
                goiYTen.includes(noiDungChen.ten) ? noiDungChen.ten : '',
              ) === false
            ) {
              setLoi(
                'Nội dung sau khi chèn vượt 4000 ký tự. Hãy rút gọn hoặc lưu ghi chú đang soạn trước.',
              )
              return
            }
            setNoiDungChen(null)
            setLoi('')
            setThongBao('Đã chèn vào ô ghi chú. Kiểm tra trước khi lưu.')
          }}
        >
          Xác nhận chèn
        </button>
        <button type="button" className={buttons.secondary} onClick={() => setNoiDungChen(null)}>
          Hủy
        </button>
      </div>
    </div>
  )
}
