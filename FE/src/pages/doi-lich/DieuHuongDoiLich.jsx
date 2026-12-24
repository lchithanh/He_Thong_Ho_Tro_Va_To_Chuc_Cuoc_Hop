import { LOP_NUT_CHINH, LOP_NUT_PHU } from '../../components/giaoDienPhongHop.js'

export default function DieuHuongDoiLich({
  canPhanHoi,
  duLieu,
  muc,
  setMuc,
  setBoLoc,
  setHoSoId,
  setKhoangNgay,
  setLoiGui,
}) {
  return (
    <nav
      className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 phong-toi:border-phong-vien"
      aria-label="Dời lịch"
    >
      {[
        ['phan-hoi', 'Phản hồi', canPhanHoi],
        ['nhat-ky', 'Nhật ký dời lịch', duLieu['nhat-ky']?.ds?.length],
      ].map(([id, ten, so]) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === muc}
          className={id === muc ? LOP_NUT_CHINH : LOP_NUT_PHU}
          onClick={() => {
            setMuc(id)
            setBoLoc('')
            setHoSoId(null)
            setKhoangNgay({})
            setLoiGui('')
          }}
        >
          {ten}
          {so != null && (
            <span className="rounded-full bg-slate-100 px-2 text-slate-800 tabular-nums">{so}</span>
          )}
        </button>
      ))}
    </nav>
  )
}
