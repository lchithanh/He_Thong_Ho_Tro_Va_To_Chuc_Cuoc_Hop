import { NGAY_DAY_DU, THANG_NAM } from './dinhDangLich.js'
import { LOP_NUT } from './dinhDangLich.js'
import { useState } from 'react'
import ChevronLeft from 'lucide-react/dist/esm/icons/chevron-left.mjs'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'
import { congNgay, dauThang, maNgay } from './lichHopHienThi.js'

function ChonNgay({ ngayChon, onChonNgay }) {
  const [thangDangXem, setThangDangXem] = useState(null)
  const thang = thangDangXem ?? dauThang(ngayChon)
  const ngayDau = congNgay(thang, -((thang.getDay() + 6) % 7))
  const homNay = maNgay(new Date())

  function chuyenThang(soThang) {
    setThangDangXem(new Date(thang.getFullYear(), thang.getMonth() + soThang, 1))
  }

  return (
    <div className="rounded-lg border border-slate-200 p-2.5">
      <div className="mb-1 flex items-center justify-between gap-1">
        <span className="text-xs font-semibold capitalize" aria-live="polite">
          {THANG_NAM.format(thang)}
        </span>
        <div className="flex">
          <button
            type="button"
            className={LOP_NUT + ' size-8'}
            aria-label="Tháng trước"
            onClick={() => chuyenThang(-1)}
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            className={LOP_NUT + ' size-8'}
            aria-label="Tháng sau"
            onClick={() => chuyenThang(1)}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 justify-items-center gap-y-1 text-xs">
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((thu) => (
          <span key={thu} className="text-slate-500">
            {thu}
          </span>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const ngay = congNgay(ngayDau, i)
          const id = maNgay(ngay)
          const duocChon = id === maNgay(ngayChon)
          return (
            <button
              key={id}
              type="button"
              aria-label={NGAY_DAY_DU.format(ngay)}
              aria-pressed={duocChon}
              aria-current={id === homNay ? 'date' : undefined}
              onClick={() => {
                setThangDangXem(null)
                onChonNgay(ngay)
              }}
              className={
                'grid size-7 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-blue-600 ' +
                (duocChon
                  ? 'bg-blue-600 text-white'
                  : ngay.getMonth() === thang.getMonth()
                    ? 'hover:bg-blue-50'
                    : 'text-slate-400 hover:bg-slate-100')
              }
            >
              {ngay.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export { ChonNgay }
