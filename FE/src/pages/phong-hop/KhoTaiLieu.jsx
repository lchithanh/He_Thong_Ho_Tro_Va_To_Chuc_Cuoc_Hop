import { LOP_KHUNG, LOP_PHU } from './hienThiTep.js'
import { DINH_DANG, BO_LOC_TEP } from './hienThiTep.js'
import { LOP_CHON, LOP_CHUA_CHON } from './hienThiTep.js'
import { LOP_O_NHAP, layDinhDang } from './hienThiTep.js'
import { TheTepHoSo } from './TheTepHoSo.jsx'
import { chuanHoaTimKiem } from '../../utils/timKiem.js'
import { useState } from 'react'
import Search from 'lucide-react/dist/esm/icons/search.mjs'

function ThanhLocHoSo({
  ten,
  soMuc,
  tuKhoa,
  setTuKhoa,
  goiY,
  nhanTimKiem,
  cacLuaChon,
  boLoc,
  setBoLoc,
  nhanBoLoc,
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-bold">
          {ten}
          <span className="min-w-6 rounded-full bg-slate-100 px-2 text-center text-xs leading-5 text-slate-700 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu-phu">
            {soMuc}
          </span>
        </h3>
        <div className="relative w-full sm:w-auto sm:min-w-56">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-500 phong-toi:text-phong-chu-phu"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={nhanTimKiem}
            placeholder={goiY}
            value={tuKhoa}
            onChange={(event) => setTuKhoa(event.target.value)}
            className={`${LOP_O_NHAP} w-full pl-9`}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={nhanBoLoc}>
        {cacLuaChon.map((loc) => (
          <button
            key={loc}
            type="button"
            aria-pressed={boLoc === loc}
            onClick={() => setBoLoc(loc)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${boLoc === loc ? LOP_CHON : LOP_CHUA_CHON}`}
          >
            {loc}
          </button>
        ))}
      </div>
    </>
  )
}

function KhoTaiLieu({ ten, danhSach, token, rong = 'Chưa có tệp đính kèm.', coNguoiGui = false }) {
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('Tất cả')
  const tuKhoaDaChuanHoa = chuanHoaTimKiem(tuKhoa)
  const tepDaLoc = danhSach.filter((tep) => {
    const loai = DINH_DANG[layDinhDang(tep.ten, tep.dinhDang)]?.ten
    const noiDungTimKiem = chuanHoaTimKiem(
      [tep.ten, tep.nguoiTaiLen, tep.ghiChu].filter(Boolean).join(' '),
    )
    return (boLoc === 'Tất cả' || loai === boLoc) && noiDungTimKiem.includes(tuKhoaDaChuanHoa)
  })

  return (
    <section className={`${LOP_KHUNG} space-y-3`}>
      {danhSach.length > 0 ? (
        <ThanhLocHoSo
          ten={ten}
          soMuc={danhSach.length}
          tuKhoa={tuKhoa}
          setTuKhoa={setTuKhoa}
          nhanTimKiem={coNguoiGui ? 'Tìm tệp đã chia sẻ' : `Tìm trong ${ten.toLowerCase()}`}
          goiY={coNguoiGui ? 'Tìm tên tệp hoặc người gửi' : 'Tìm theo tên tệp'}
          cacLuaChon={BO_LOC_TEP}
          boLoc={boLoc}
          setBoLoc={setBoLoc}
          nhanBoLoc="Lọc theo định dạng tệp"
        />
      ) : (
        <h3 className="font-bold">{ten}</h3>
      )}
      {tepDaLoc.length > 0 ? (
        <ul className="space-y-2">
          {tepDaLoc.map((tep) => (
            <li key={tep.taiLieuId} className={LOP_KHUNG}>
              <TheTepHoSo tep={tep} token={token} />
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className={LOP_PHU}>
          {danhSach.length ? 'Không tìm thấy tệp phù hợp.' : rong}
        </p>
      )}
    </section>
  )
}

export { KhoTaiLieu, ThanhLocHoSo }
