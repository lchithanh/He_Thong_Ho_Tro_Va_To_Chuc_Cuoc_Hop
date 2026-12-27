const NGAY_DAY_DU = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'full' })

const THU_NGAN = new Intl.DateTimeFormat('vi-VN', { weekday: 'short' })

const NGAY_THANG = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric' })

const GIO_PHUT = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const THANG_NAM = new Intl.DateTimeFormat('vi-VN', { month: 'long', year: 'numeric' })

const CAC_GIO = Array.from({ length: 24 }, (_, gio) => gio)

const LOP_NUT =
  'inline-flex h-9 items-center justify-center rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600'

export { NGAY_DAY_DU, NGAY_THANG, THANG_NAM, LOP_NUT, THU_NGAN, CAC_GIO, GIO_PHUT }
