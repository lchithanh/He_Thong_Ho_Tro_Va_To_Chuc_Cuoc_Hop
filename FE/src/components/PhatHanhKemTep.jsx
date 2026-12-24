import { useState } from 'react'

export default function PhatHanhKemTep({ tenLoai, dangXuLy, onPhatHanh }) {
  const [tep, setTep] = useState(null)
  const [loi, setLoi] = useState('')
  function xuLy() {
    if (dangXuLy) return
    if (
      tep &&
      (!tep.name.toLowerCase().endsWith('.pdf') ||
        !tep.size ||
        tep.size > 10 * 1024 * 1024 ||
        tep.name.length > 180)
    ) {
      setLoi('Chọn PDF hợp lệ, tối đa 10 MB, tên tối đa 180 ký tự.')
      return
    }
    const nhan = tep
      ? 'Phát hành kèm PDF “' +
        tep.name +
        '”? Xác nhận tệp đúng nội dung đã duyệt và được trình bày khổ A4.'
      : 'Phát hành nội dung đã duyệt? Người nhận có thể tải bản sao A4.'
    if (!window.confirm(nhan)) return
    setLoi('')
    onPhatHanh(tep)
  }
  return (
    <section className="space-y-3 rounded-lg border border-slate-200 p-3">
      <h3 className="text-sm font-semibold">Phát hành {tenLoai}</h3>
      <p className="text-xs text-slate-600">
        Xem trước A4 và tải Word/PDF ở bản xem văn bản. Có thể đính kèm bản PDF chính thức đã kiểm
        tra, tối đa 10 MB. Không chọn tệp vẫn phát hành được nội dung.
      </p>
      <label className="block text-sm font-medium">
        PDF chính thức (tùy chọn)
        <input
          type="file"
          accept=".pdf,application/pdf"
          disabled={dangXuLy}
          className="block w-full py-2 text-xs"
          onChange={(e) => {
            setTep(e.target.files?.[0] || null)
            setLoi('')
          }}
        />
      </label>
      <button
        type="button"
        onClick={xuLy}
        disabled={dangXuLy}
        aria-busy={dangXuLy}
        className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {dangXuLy ? 'Đang phát hành…' : tep ? 'Phát hành kèm PDF' : 'Phát hành nội dung'}
      </button>
      {loi && (
        <p role="alert" className="text-xs text-red-800">
          {loi}
        </p>
      )}
    </section>
  )
}
