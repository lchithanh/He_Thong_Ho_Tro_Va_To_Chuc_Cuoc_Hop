import HieuLucVanBan, { nhanHieuLuc } from '../../components/HieuLucVanBan.jsx'
import BanXemTruocVanBan from '../thuky/BanXemTruocVanBan.jsx'

export default function XemVanBanCuocHop({ vanBan, ten, tenChuTri, tenThuKy, thongTin = [] }) {
  const hl = vanBan.hieuLuc
  const noiDung = hl?.trangThai === 'DA_THU_HOI' ? 'Văn bản đã thu hồi, không còn hiệu lực.'
    : hl ? hl.noiDung : vanBan.noiDungChinhThuc ?? vanBan.noiDung
  return <div className="space-y-4">
    <HieuLucVanBan vanBan={vanBan} />
    <BanXemTruocVanBan tenLoai={ten} tieuDe={hl?.tieuDe ?? vanBan.tieuDe}
      noiDung={noiDung} trangThai={hl || vanBan.trangThai === 'DA_PHAT_HANH' ? nhanHieuLuc(vanBan) : vanBan.trangThai}
      ngayPhatHanh={hl?.lichSu?.at(-1)?.thoiDiem ?? vanBan.ngayPhatHanh}
      tenNguoiKy={tenChuTri} tenThuKy={tenThuKy ?? vanBan.tenNguoiSoan} thongTin={thongTin} />
  </div>
}
