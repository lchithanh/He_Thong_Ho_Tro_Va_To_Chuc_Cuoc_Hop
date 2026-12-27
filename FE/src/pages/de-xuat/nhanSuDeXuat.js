const CAP_NHAN_SU = {
  LANH_DAO: 'Lãnh đạo',
  TRUONG_PHONG: 'Trưởng phòng',
  CAN_BO: 'Cán bộ, thư ký',
  PHONG_BAN: 'Phòng ban',
}

const DS_RONG = []

function mucNhanSu(nguoi) {
  return {
    id: 'nguoi-' + nguoi.nguoiDungId,
    nguoiDungId: nguoi.nguoiDungId,
    ten: nguoi.hoTen,
    phongBanId: nguoi.phongBanId,
    tenPhongBan: nguoi.tenPhongBan,
    cap: nguoi.capNhanSu,
    moTa: [nguoi.chucVu, CAP_NHAN_SU[nguoi.capNhanSu], nguoi.tenPhongBan]
      .filter(Boolean)
      .join(' · '),
    giaTri: [nguoi.hoTen, nguoi.tenPhongBan, nguoi.chucVu].filter(Boolean).join(' · '),
  }
}

export { CAP_NHAN_SU, DS_RONG, mucNhanSu }
