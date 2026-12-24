import LockKeyhole from 'lucide-react/dist/esm/icons/lock-keyhole.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'

const KET_QUA_NGHI_QUYET = {
  THONG_QUA: 'Nghị quyết được thông qua',
  KHONG_THONG_QUA: 'Nghị quyết không được thông qua',
  CHUA_DAT_DA_SO: 'Nghị quyết chưa đạt đa số',
  KHONG_DU_DIEU_KIEN: 'Nghị quyết chưa đủ tỷ lệ tham gia; cần tạo phiên biểu quyết mới',
}

const MAU_LUA_CHON = {
  'Đồng ý': 'bg-green-500',
  'Không đồng ý': 'bg-rose-500',
  'Không ý kiến': 'bg-slate-400',
  'Phiếu trắng': 'bg-slate-400',
}

const DINH_DANG_PHAN_TRAM = new Intl.NumberFormat('vi-VN', {
  style: 'percent',
  maximumFractionDigits: 1,
})

export default function BangKetQuaBieuQuyet({ ketQua, hienLyDo = false }) {
  const {
    tongSoPhieu,
    ketQuaNghiQuyet,
    hoaPhieu,
    luaChonThangId,
    luaChon = [],
    lyDoKhongDongY,
    cheDoBieuQuyet,
    danhSachPhieuCongKhai,
    soNguoiDuocBieuQuyet,
  } = ketQua
  const luaChonThang = luaChon.find((muc) => muc.luaChonId === luaChonThangId)
  const laCongKhai = cheDoBieuQuyet === 'CONG_KHAI'
  const laAnDanh = cheDoBieuQuyet === 'AN_DANH'
  return (
    <div className="space-y-3">
      {(laAnDanh || laCongKhai) && (
        <div
          className={
            'rounded-lg border px-3 py-2.5 ' +
            (laAnDanh
              ? 'border-amber-200 bg-amber-50 text-amber-950 phong-toi:border-phong-vien-vang phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang'
              : 'border-blue-200 bg-blue-50 text-blue-950 phong-toi:border-phong-vien-xanh phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh')
          }
        >
          <p className="flex items-center gap-2 font-semibold">
            {laAnDanh ? (
              <LockKeyhole size={17} aria-hidden="true" />
            ) : (
              <Users size={17} aria-hidden="true" />
            )}
            {laAnDanh ? 'Kết quả bỏ phiếu kín' : 'Kết quả biểu quyết công khai'}
          </p>
          <p className="mt-1 text-xs">
            {laAnDanh
              ? 'Chỉ hiển thị số phiếu và tỷ lệ. Không công bố danh tính, lựa chọn cá nhân hoặc lý do riêng.'
              : 'Hiển thị kết quả tổng hợp và các phiếu có danh tính sau khi phiên đóng.'}
          </p>
        </div>
      )}
      <p className="font-medium">
        Tổng số phiếu · {tongSoPhieu}
        {soNguoiDuocBieuQuyet > 0 && `/${soNguoiDuocBieuQuyet} cử tri`}
      </p>
      {tongSoPhieu === 0 && <p>Chưa có phiếu để xác định kết quả.</p>}
      {ketQua.tyLeThamGiaToiThieu != null && (
        <p className="text-sm">Tỷ lệ gửi phiếu yêu cầu: {ketQua.tyLeThamGiaToiThieu}%</p>
      )}
      {ketQua.trangThai === 'DA_DONG' && ketQua.datTyLeThamGia === false && (
        <p role="status" className="rounded-lg bg-amber-50 p-3 font-semibold text-amber-900">
          Không đủ tỷ lệ tham gia. Kết quả phiếu chỉ để đối chiếu; không có kết quả có hiệu lực.
        </p>
      )}
      {ketQuaNghiQuyet && <p className="font-semibold">{KET_QUA_NGHI_QUYET[ketQuaNghiQuyet]}</p>}
      {ketQua.datTyLeThamGia !== false && !ketQuaNghiQuyet && hoaPhieu && (
        <p>Hòa phiếu. Chưa xác định phương án thắng.</p>
      )}
      {ketQua.datTyLeThamGia !== false && luaChonThang && (
        <p>Nhiều phiếu nhất · {luaChonThang.noiDung}</p>
      )}

      <ul className="space-y-3">
        {luaChon.map((muc) => {
          const tyLe = tongSoPhieu > 0 ? muc.soPhieu / tongSoPhieu : 0
          return (
            <li key={muc.luaChonId}>
              <div className="mb-1.5 flex flex-wrap justify-between gap-x-3 font-medium">
                <span className="wrap-anywhere">{muc.noiDung}</span>
                <span className="tabular-nums text-slate-600 phong-toi:text-phong-chu-phu">
                  {muc.soPhieu} phiếu ({DINH_DANG_PHAN_TRAM.format(tyLe)})
                </span>
              </div>
              <div
                aria-hidden="true"
                className="h-2 overflow-hidden rounded-full bg-slate-200 phong-toi:bg-[#35435a]"
              >
                <div
                  className={`h-full rounded-full ${MAU_LUA_CHON[muc.noiDung] ?? 'bg-blue-500'}`}
                  style={{ width: `${tyLe * 100}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>

      {laCongKhai && Array.isArray(danhSachPhieuCongKhai) && (
        <details className="rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien">
          <summary className="cursor-pointer font-semibold">
            Chi tiết phiếu công khai ({danhSachPhieuCongKhai.length})
          </summary>
          {danhSachPhieuCongKhai.length === 0 ? (
            <p className="mt-2 text-sm">Chưa có phiếu có danh tính.</p>
          ) : (
            <div className="mt-2 max-h-72 overflow-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 phong-toi:border-phong-vien">
                    <th scope="col" className="p-2">
                      Người bỏ phiếu
                    </th>
                    <th scope="col" className="p-2">
                      Lựa chọn
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {danhSachPhieuCongKhai.map((phieu, index) => (
                    <tr
                      key={index}
                      className="border-b border-slate-100 phong-toi:border-phong-vien"
                    >
                      <td className="p-2 wrap-anywhere">{phieu.hoTen}</td>
                      <td className="p-2 wrap-anywhere">
                        {luaChon.find((lc) => lc.luaChonId === phieu.luaChonId)?.noiDung ??
                          'Không xác định'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </details>
      )}
      {laCongKhai && hienLyDo && lyDoKhongDongY?.length > 0 && (
        <div className="border-t border-slate-200 phong-toi:border-phong-vien pt-3">
          <p className="font-semibold">Lý do không đồng ý</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {lyDoKhongDongY.map((lyDo, index) => (
              <li className="wrap-anywhere" key={index}>
                {lyDo}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
