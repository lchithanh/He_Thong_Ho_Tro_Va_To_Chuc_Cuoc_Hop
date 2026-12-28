import Award from 'lucide-react/dist/esm/icons/award.mjs'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import FileSignature from 'lucide-react/dist/esm/icons/file-signature.mjs'
import NotebookPen from 'lucide-react/dist/esm/icons/notebook-pen.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'

const CAC_MUC = [
  { id: 'noi-dung', ten: 'Tổng quan', Icon: CalendarDays },
  { id: 'ghi-chu', ten: 'Sổ thư ký', Icon: NotebookPen },
  { id: 'diem-danh', ten: 'Điểm danh', tacVuChuTri: 'Xem điểm danh', Icon: Users },
  { id: 'bieu-quyet', ten: 'Biểu quyết', tacVuChuTri: 'Quản lý biểu quyết', Icon: Vote },
  { id: 'bau-chon', ten: 'Bầu chọn', tacVuChuTri: 'Quản lý bầu chọn', Icon: Award },
  { id: 'nghi-quyet', ten: 'Nghị quyết', tacVuChuTri: 'Quản lý nghị quyết', Icon: FileSignature },
  { id: 'tai-lieu', ten: 'Hồ sơ và tài liệu', Icon: FileSignature },
]

function duocMoMuc(id, { chiXemHoSo, laThuKy, laChuTri, dangHop, coMat }) {
  if (chiXemHoSo) return id === 'tai-lieu'
  if (id === 'ghi-chu') return laThuKy && dangHop
  if (id === 'diem-danh') return laThuKy || laChuTri
  if (id === 'bieu-quyet') return laChuTri || coMat
  if (id === 'bau-chon' || id === 'nghi-quyet') return laThuKy || laChuTri || coMat
  return true
}

export function taoDieuHuong(muc, quyen) {
  const cacMuc = []
  const cacNhom = []
  const mucQuyetDinh = []
  let macDinh = 'noi-dung'
  if (quyen.chiXemHoSo) macDinh = 'tai-lieu'
  else if (quyen.laThuKy && quyen.dangHop) macDinh = 'diem-danh'

  let mucMacDinh
  let mucHienTai
  for (const item of CAC_MUC) {
    if (item.id === macDinh) mucMacDinh = item
    if (!quyen.daTai || !duocMoMuc(item.id, quyen)) continue
    cacMuc.push(item)
    if (item.id === muc) mucHienTai = item

    // Ba nghiệp vụ cùng dùng một tab chính, từng mục con vẫn có quyền riêng.
    if (['bieu-quyet', 'bau-chon', 'nghi-quyet'].includes(item.id)) {
      if (!mucQuyetDinh.length)
        cacNhom.push({ id: 'quyet-dinh', ten: 'Biểu quyết & bầu chọn', Icon: Vote })
      mucQuyetDinh.push(item)
    } else {
      cacNhom.push(item)
    }
  }
  if (!mucHienTai) mucHienTai = mucMacDinh
  const nhomHienTai = mucQuyetDinh.includes(mucHienTai) ? 'quyet-dinh' : mucHienTai.id
  return { cacMuc, cacNhom, mucQuyetDinh, mucHienTai, nhomHienTai }
}
