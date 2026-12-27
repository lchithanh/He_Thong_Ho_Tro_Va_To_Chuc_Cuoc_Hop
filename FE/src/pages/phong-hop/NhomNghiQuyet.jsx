import { LOP_KHUNG, LOP_PHU } from './hienThiTep.js'
import { TheTepHoSo } from './TheTepHoSo.jsx'
import { ThanhLocHoSo } from './KhoTaiLieu.jsx'
import { chuanHoaTimKiem } from '../../utils/timKiem.js'
import { useState } from 'react'

const TRANG_THAI_NGHI_QUYET = ['Tất cả', 'Dự thảo và đang xử lý', 'Đã thông qua']

function NhomNghiQuyet({ danhSach, token, cuocHopId }) {
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('Tất cả')
  const tuKhoaDaChuanHoa = chuanHoaTimKiem(tuKhoa)
  const daLoc = danhSach.filter((muc) => chuanHoaTimKiem(muc.tieuDe).includes(tuKhoaDaChuanHoa))
  const nhomNghiQuyet = [
    { ten: TRANG_THAI_NGHI_QUYET[1], muc: daLoc.filter((muc) => muc.trangThai !== 'THONG_QUA') },
    { ten: TRANG_THAI_NGHI_QUYET[2], muc: daLoc.filter((muc) => muc.trangThai === 'THONG_QUA') },
  ].filter(({ ten, muc }) => muc.length > 0 && (boLoc === 'Tất cả' || ten === boLoc))

  return (
    <section className={`${LOP_KHUNG} space-y-4`}>
      {danhSach.length > 0 ? (
        <ThanhLocHoSo
          ten="Danh sách nghị quyết"
          soMuc={danhSach.length}
          tuKhoa={tuKhoa}
          setTuKhoa={setTuKhoa}
          nhanTimKiem="Tìm nghị quyết"
          goiY="Tìm theo tiêu đề nghị quyết"
          cacLuaChon={TRANG_THAI_NGHI_QUYET}
          boLoc={boLoc}
          setBoLoc={setBoLoc}
          nhanBoLoc="Lọc theo trạng thái nghị quyết"
        />
      ) : (
        <h3 className="font-bold">Danh sách nghị quyết</h3>
      )}
      {nhomNghiQuyet.map(({ ten, muc }) => (
        <section key={ten} className="space-y-2">
          <h4 className="font-semibold">{ten}</h4>
          <ul className="space-y-2">
            {muc.map((nghiQuyet) => (
              <li key={nghiQuyet.nghiQuyetId} className={LOP_KHUNG}>
                <TheTepHoSo
                  token={token}
                  tep={{
                    taiLieuId: nghiQuyet.taiLieuId,
                    ten: nghiQuyet.tieuDe,
                    tenTaiVe: nghiQuyet.tieuDe + '.pdf',
                    dinhDang: 'pdf',
                    duongDan: nghiQuyet.taiLieuId
                      ? `/api/cuoc-hop/${cuocHopId}/nghi-quyet/${nghiQuyet.nghiQuyetId}/tep`
                      : null,
                  }}
                  trangThai={{
                    ma: nghiQuyet.trangThai,
                    ten:
                      nghiQuyet.trangThai === 'NHAP'
                        ? nghiQuyet.ngayCongBo
                          ? 'Dự thảo đã công bố'
                          : 'Bản nháp'
                        : undefined,
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {nhomNghiQuyet.length === 0 && (
        <p role="status" className={LOP_PHU}>
          {danhSach.length
            ? 'Không tìm thấy nghị quyết phù hợp.'
            : 'Chưa có nghị quyết được chia sẻ.'}
        </p>
      )}
    </section>
  )
}

export { NhomNghiQuyet }
