import { LOP_KHUNG, LOP_PHU } from './hienThiTep.js'
import { NhanTrangThai } from './TheTepHoSo.jsx'
import { KhoTaiLieu } from './KhoTaiLieu.jsx'
import HieuLucVanBan from '../../components/HieuLucVanBan.jsx'
import ClipboardList from 'lucide-react/dist/esm/icons/clipboard-list.mjs'

function NhomVanBan({ vanBan, token, ten, loai, cuocHopId }) {
  const tenThuong = ten.toLocaleLowerCase('vi')

  return (
    <div className="space-y-4">
      <section className={`${LOP_KHUNG} space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-bold">
            <ClipboardList size={19} aria-hidden="true" /> {ten}
          </h3>
          {vanBan && !vanBan.hieuLuc && <NhanTrangThai ma={vanBan.trangThai} />}
        </div>
        {!vanBan && <p className={LOP_PHU}>Chưa có {tenThuong}.</p>}
        {vanBan?.coTheXem && (
          <>
            <h4 className="wrap-anywhere font-semibold">
              {vanBan.hieuLuc?.tieuDe ?? vanBan.tieuDe}
            </h4>
            {vanBan.hieuLuc?.trangThai === 'DA_THU_HOI' ? (
              <p className="text-sm font-semibold text-rose-700">
                Văn bản đã thu hồi, không còn hiệu lực.
              </p>
            ) : (
              (vanBan.hieuLuc ? vanBan.hieuLuc.noiDung : vanBan.noiDung) && (
                <p className="whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed">
                  {vanBan.hieuLuc ? vanBan.hieuLuc.noiDung : vanBan.noiDung}
                </p>
              )
            )}
          </>
        )}
        {vanBan && !vanBan.coTheXem && (
          <p className={LOP_PHU}>
            Thành viên có lời mời hợp lệ được xem văn bản sau khi phát hành và trong thời gian còn hiệu lực.
          </p>
        )}
      </section>
      {vanBan?.coTheXem && (
        <HieuLucVanBan vanBan={vanBan} token={token} cuocHopId={cuocHopId} loai={loai} />
      )}
      {vanBan?.coTheXem && (
        <KhoTaiLieu
          ten={`Tệp ${vanBan.hieuLuc?.phienBan > 1 ? 'bản gốc (lịch sử)' : 'đính kèm'} ${tenThuong}`}
          danhSach={vanBan.taiLieu}
          token={token}
        />
      )}
    </div>
  )
}

export { NhomVanBan }
