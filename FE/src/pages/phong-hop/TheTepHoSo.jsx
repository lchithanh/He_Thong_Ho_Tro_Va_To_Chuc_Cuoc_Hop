import { TRANG_THAI, DINH_DANG } from './hienThiTep.js'
import { LOP_CHUA_CHON, layDinhDang } from './hienThiTep.js'
import { hienThiDungLuong } from './hienThiTep.js'
import FileSpreadsheet from 'lucide-react/dist/esm/icons/file-spreadsheet.mjs'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import MessageSquare from 'lucide-react/dist/esm/icons/message-square.mjs'
import TepHoSo from '../../components/TepHoSo.jsx'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

function NhanTrangThai({ ma, ten }) {
  const mau = ['THONG_QUA', 'DA_DUYET', 'DA_PHAT_HANH'].includes(ma)
    ? DINH_DANG.xlsx.mau
    : LOP_CHUA_CHON
  return (
    <span className={`inline-flex w-fit rounded-full px-2 py-1 text-xs font-semibold ${mau}`}>
      {ten ?? TRANG_THAI[ma] ?? ma}
    </span>
  )
}

export function TheTepHoSo({ tep, token, trangThai }) {
  const dinhDang = layDinhDang(tep.ten, tep.dinhDang)
  const { ten, mau } = DINH_DANG[dinhDang] ?? { ten: 'Tệp', mau: LOP_CHUA_CHON }
  const Icon = ten === 'Excel' ? FileSpreadsheet : FileText
  const thongTin = [
    tep.nguoiTaiLen,
    tep.ngayTaiLen && dinhDangNgayGio(tep.ngayTaiLen),
    hienThiDungLuong(tep.dungLuongByte),
  ].filter(Boolean)
  const tomTat = (
    <div className="flex min-w-0 flex-1 basis-56 items-start gap-3">
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${mau}`}>
        <Icon size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="wrap-anywhere text-sm font-bold">{tep.ten}</p>
          {tep.duongDan && (
            <span className={`rounded px-1.5 py-0.5 text-[0.65rem] font-bold uppercase ${mau}`}>
              {ten}
            </span>
          )}
          {trangThai && <NhanTrangThai ma={trangThai.ma} ten={trangThai.ten} />}
        </div>
        {thongTin.length > 0 && (
          <p className="wrap-anywhere text-xs text-slate-600 phong-toi:text-phong-chu-phu">
            {thongTin.join(' · ')}
          </p>
        )}
        {tep.ghiChu && (
          <p className="flex items-start gap-1.5 text-xs text-slate-700 phong-toi:text-phong-chu-phu">
            <MessageSquare size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-pre-wrap wrap-anywhere">{tep.ghiChu}</span>
          </p>
        )}
      </div>
    </div>
  )

  if (!tep.duongDan) return tomTat
  return (
    <TepHoSo
      token={token}
      ten={tep.tenTaiVe ?? tep.ten}
      duongDan={tep.duongDan}
      tomTat={tomTat}
      dinhDang={dinhDang}
    />
  )
}

export { NhanTrangThai }
