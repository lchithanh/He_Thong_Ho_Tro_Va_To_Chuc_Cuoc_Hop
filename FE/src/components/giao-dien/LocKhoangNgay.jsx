import { LOP_TRUONG } from './quyChuanGiaoDien.js'
import NutBam from './NutBam.jsx'

export default function LocKhoangNgay({ khoangNgay, onKhoangNgay, ten = 'Khoảng ngày' }) {
  const { tuNgay = '', denNgay = '' } = khoangNgay
  return (
    <fieldset aria-label={ten} className="flex flex-wrap items-end gap-2">
      <label className="grid gap-1 text-xs font-medium">
        Từ ngày
        <input
          className={LOP_TRUONG}
          type="date"
          value={tuNgay}
          max={denNgay || undefined}
          onInput={(event) => onKhoangNgay({ ...khoangNgay, tuNgay: event.target.value })}
        />
      </label>
      <label className="grid gap-1 text-xs font-medium">
        Đến ngày
        <input
          className={LOP_TRUONG}
          type="date"
          value={denNgay}
          min={tuNgay || undefined}
          onInput={(event) => onKhoangNgay({ ...khoangNgay, denNgay: event.target.value })}
        />
      </label>
      {(tuNgay || denNgay) && (
        <NutBam type="button" kieu="phu" onClick={() => onKhoangNgay({})}>
          Xóa lọc ngày
        </NutBam>
      )}
    </fieldset>
  )
}
