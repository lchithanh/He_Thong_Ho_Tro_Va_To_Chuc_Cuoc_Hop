import Building2 from 'lucide-react/dist/esm/icons/building-2.mjs'
import DoorOpen from 'lucide-react/dist/esm/icons/door-open.mjs'
import MonitorCog from 'lucide-react/dist/esm/icons/monitor-cog.mjs'
import UserRoundCog from 'lucide-react/dist/esm/icons/user-round-cog.mjs'
import FolderSearch from 'lucide-react/dist/esm/icons/folder-search.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import { useDieuHuongUrl } from './useDieuHuongUrl.js'
import BoCucChung from './BoCucChung.jsx'
import TongQuanQuanTri from '../pages/quan-tri/TrangTongQuanQuanTri.jsx'
import DanhMucQuanTri from '../pages/quan-tri/TrangDanhMucQuanTri.jsx'
import PhanCongThuKy from '../pages/quan-tri/TrangPhanCongThuKy.jsx'
import DoiSoatKhoTep from '../pages/quan-tri/TrangDoiSoatKhoTep.jsx'

const NHOM_MENU = [
  { id: 'tai-khoan', loai: 'users', ten: 'Quản lý tài khoản', BieuTuong: Users },
  { id: 'phong-ban', loai: 'departments', ten: 'Quản lý phòng ban', BieuTuong: Building2 },
  { id: 'phong-hop', loai: 'meeting-rooms', ten: 'Quản lý phòng họp', BieuTuong: DoorOpen },
  { id: 'thiet-bi', loai: 'equipment', ten: 'Quản lý thiết bị', BieuTuong: MonitorCog },
  { id: 'phan-cong-thu-ky', ten: 'Phân công thư ký', BieuTuong: UserRoundCog },
  { id: 'doi-soat-kho-tep', ten: 'Đối soát kho tệp', BieuTuong: FolderSearch },
]

/** Quản trị dùng chung topbar, sidebar, tìm kiếm và thông báo với không gian làm việc. */
export default function KhongGianQuanTri({ nguoiDung, onDangXuat }) {
  const [route, diDen] = useDieuHuongUrl('quan-tri')
  const mucDangChon =
    route.loai === 'quan-tri' && NHOM_MENU.some((m) => m.id === route.muc) ? route.muc : 'tong-quan'
  const muc = NHOM_MENU.find((item) => item.id === mucDangChon)
  const chonMuc = (id) =>
    diDen({
      loai: 'quan-tri',
      muc: id === 'tong-quan' || NHOM_MENU.some((m) => m.id === id) ? id : 'tong-quan',
    })

  return (
    <BoCucChung
      nguoiDung={nguoiDung}
      onDangXuat={onDangXuat}
      dieuHuong={NHOM_MENU}
      mucDangChon={mucDangChon}
      tenTrang={muc?.ten || 'Tổng quan hệ thống'}
      onChonMuc={chonMuc}
      onMoThongBao={() => chonMuc('tong-quan')}
    >
      {mucDangChon === 'tong-quan' && (
        <TongQuanQuanTri
          token={nguoiDung.token}
          onChonMuc={(id) => chonMuc(id === 'phan-cong' ? 'phan-cong-thu-ky' : id)}
        />
      )}
      {muc && (
        <nav aria-label="Danh mục quản trị" className="em-admin-tabs">
          {NHOM_MENU.map(({ id, ten, BieuTuong }) => (
            <button
              key={id}
              type="button"
              aria-current={mucDangChon === id ? 'page' : undefined}
              onClick={() => chonMuc(id)}
            >
              <BieuTuong size={15} /> {ten.replace('Quản lý ', '')}
            </button>
          ))}
        </nav>
      )}
      {mucDangChon === 'phan-cong-thu-ky' && <PhanCongThuKy token={nguoiDung.token} />}
      {mucDangChon === 'doi-soat-kho-tep' && <DoiSoatKhoTep token={nguoiDung.token} />}
      {muc?.loai && (
        <DanhMucQuanTri
          key={muc.loai}
          token={nguoiDung.token}
          loai={muc.loai}
          nguoiDungId={nguoiDung.nguoiDungId}
          onXemThietBi={() => chonMuc('thiet-bi')}
        />
      )}
    </BoCucChung>
  )
}
