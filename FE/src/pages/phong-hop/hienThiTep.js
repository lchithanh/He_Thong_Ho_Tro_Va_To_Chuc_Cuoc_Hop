import { LOP_THE } from '../../components/giaoDienPhongHop.js'

const TRANG_THAI = {
  NHAP: 'Đang cập nhật',
  DANG_BIEU_QUYET: 'Đã lập phiên biểu quyết',
  THONG_QUA: 'Đã thông qua',
  KHONG_THONG_QUA: 'Không thông qua',
  CHUA_DAT_DA_SO: 'Chưa đạt đa số',
  YEU_CAU_CHINH_SUA: 'Yêu cầu chỉnh sửa',
  CHO_DUYET: 'Chờ duyệt',
  DA_DUYET: 'Đã duyệt',
  BI_TRA_LAI: 'Đã trả lại',
  DA_PHAT_HANH: 'Đã phát hành',
}

const LOP_KHUNG = LOP_THE

const LOP_PHU = 'text-sm text-slate-600 phong-toi:text-phong-chu-phu'

const DINH_DANG = {
  pdf: {
    ten: 'PDF',
    mau: 'bg-red-50 text-red-800 phong-toi:bg-phong-nhan-do phong-toi:text-phong-do',
  },
  doc: {
    ten: 'Word',
    mau: 'bg-blue-50 text-blue-800 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh',
  },
  docx: {
    ten: 'Word',
    mau: 'bg-blue-50 text-blue-800 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh',
  },
  xls: {
    ten: 'Excel',
    mau: 'bg-green-50 text-green-800 phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc',
  },
  xlsx: {
    ten: 'Excel',
    mau: 'bg-green-50 text-green-800 phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc',
  },
}

const BO_LOC_TEP = ['Tất cả', 'Excel', 'PDF', 'Word']

const LOP_CHON =
  'border-blue-800 bg-blue-800 text-white phong-toi:border-phong-vien-xanh phong-toi:bg-phong-menu-chon phong-toi:text-white'

const LOP_CHUA_CHON =
  'border-slate-200 bg-slate-100 text-slate-700 hover:bg-blue-50 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu-phu phong-toi:hover:bg-phong-nhan-xanh'

const LOP_O_NHAP = 'rounded-lg border border-slate-300 px-3 py-2 text-sm phong-toi:truong-phong-hop'

const TOI_DA_BYTE = 10 * 1024 * 1024

function layDinhDang(ten, dinhDang) {
  return (dinhDang || ten.split('.').at(-1)).toLowerCase()
}

function hienThiDungLuong(soByte) {
  if (!Number.isFinite(soByte)) return null
  if (soByte < 1024) return `${soByte} B`
  const dinhDang = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })
  return soByte < 1024 ** 2
    ? `${dinhDang.format(soByte / 1024)} KB`
    : `${dinhDang.format(soByte / 1024 ** 2)} MB`
}

export {
  LOP_KHUNG,
  LOP_PHU,
  DINH_DANG,
  LOP_CHON,
  LOP_CHUA_CHON,
  LOP_O_NHAP,
  TOI_DA_BYTE,
  layDinhDang,
  TRANG_THAI,
  hienThiDungLuong,
  BO_LOC_TEP,
}
