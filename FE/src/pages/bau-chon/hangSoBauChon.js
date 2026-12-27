import { LOP_NUT_CHINH } from '../../components/giaoDienPhongHop.js'

const NUT = LOP_NUT_CHINH

const TEN_CHE_DO = {
  CONG_KHAI: 'Công khai',
  AN_DANH: 'Bỏ phiếu kín',
  LICH_SU: 'Lịch sử · Không công khai phiếu',
}

const MAU_TRANG_THAI = { DANG_MO: 'vang', DA_CHOT: 'luc', CHO_PHAN_DINH: 'vang', DA_HUY: 'do' }

const MAU_KET_QUA = { DUOC_CHON: 'luc', DONG_PHIEU: 'vang' }

const BO_LOC = [
  ['', 'Tất cả'],
  ['DANG_DE_CU', 'Đang đề cử'],
  ['DANG_MO', 'Đang nhận phiếu'],
  ['NHAP', 'Chưa mở'],
  ['CHO_PHAN_DINH', 'Chờ bầu phụ'],
  ['da-chot', 'Đã kết thúc'],
]

const KET_QUA = { DUOC_CHON: 'Được chọn', DONG_PHIEU: 'Đồng phiếu', LOAI: 'Dừng ở vòng này' }

const TRANG_THAI = {
  NHAP: 'Chưa mở',
  DANG_MO: 'Đang nhận phiếu',
  DA_CHOT: 'Đã chốt',
  CHO_PHAN_DINH: 'Chờ bầu phụ',
  DA_HUY: 'Đã dừng chưa hoàn tất',
}

export { NUT, TEN_CHE_DO, BO_LOC, MAU_TRANG_THAI, MAU_KET_QUA, KET_QUA, TRANG_THAI }
