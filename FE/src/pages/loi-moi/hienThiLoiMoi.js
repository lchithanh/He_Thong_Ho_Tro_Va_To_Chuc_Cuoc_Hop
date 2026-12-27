const TRANG_THAI = {
  CHO_PHAN_HOI: { ten: 'Chờ phản hồi', mau: 'vang' },
  DA_XAC_NHAN: { ten: 'Đã xác nhận', mau: 'luc' },
  TU_CHOI: { ten: 'Đã từ chối', mau: 'do' },
  XIN_VANG: { ten: 'Đã báo xin vắng', mau: 'vang' },
  DA_HUY: { ten: 'Đã thu hồi', mau: 'do' },
  LICH_DA_HUY: { ten: 'Lịch đã hủy · Chờ lịch mới', mau: 'do' },
  CUOC_HOP_DA_HUY: { ten: 'Cuộc họp đã hủy', mau: 'do' },
  TAM_DUNG: { ten: 'Tạm dừng phản hồi', mau: 'vang' },
}

const HINH_THUC = { TRUC_TIEP: 'Trực tiếp', TRUC_TUYEN: 'Trực tuyến', KET_HOP: 'Kết hợp' }

const PHAM_VI = {
  NOI_BO: 'Nội bộ',
  LIEN_PHONG_BAN: 'Liên phòng ban',
  TOAN_CO_QUAN: 'Toàn cơ quan',
  BEN_NGOAI: 'Có khách bên ngoài',
}

const LOP_LOI = 'rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900'

const LOP_THAO_TAC = 'flex flex-wrap items-center gap-2'

const DINH_DANG_GIO = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export { TRANG_THAI, HINH_THUC, LOP_LOI, PHAM_VI, LOP_THAO_TAC, DINH_DANG_GIO }
