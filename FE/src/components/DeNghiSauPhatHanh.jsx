import NutBam from './giao-dien/NutBam.jsx'
import TepHoSo from './TepHoSo.jsx'
import { useXuLyVanBan } from '../features/sau-phat-hanh/useXuLyVanBan.js'
import { buocTiepTheo, nhan, ten } from '../features/sau-phat-hanh/quyTrinh.js'
import BieuMauDieuChinh from '../features/sau-phat-hanh/BieuMauDieuChinh.jsx'
import QuyetDinhChuTri from '../features/sau-phat-hanh/QuyetDinhChuTri.jsx'

export default function DeNghiSauPhatHanh({ url, token, hl, chuTri, onDaXuLy }) {
  const { ds, cu, gui, loi, dangGui, taiLai } = useXuLyVanBan(url, token, hl, onDaXuLy)
  const buoc = buocTiepTheo(cu?.trangThai, chuTri)
  const moi = ['GIAO', 'TRINH'].includes(buoc)
  const choCapNhat = cu?.trangThai === 'DA_DUYET' && hl.phienBan <= cu.phienBan
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 p-4 phong-toi:border-phong-vien">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">
          {chuTri ? 'Chủ trì · Xét duyệt và giao xử lý' : 'Thư ký · Xử lý văn bản'}
        </h4>
        <button className="text-sm underline" type="button" disabled={dangGui} onClick={taiLai}>
          Làm mới
        </button>
      </div>
      {!ds && !loi && <p role="status">Đang tải yêu cầu…</p>}
      {cu && (
        <div className="space-y-2 rounded-lg bg-slate-100 p-3 text-sm phong-toi:bg-phong-mat-noi">
          <p role="status" className="font-semibold">
            {ten[cu.thaoTac]} · Bản {cu.phienBan} · {nhan[cu.trangThai]}
          </p>
          <p className="whitespace-pre-wrap break-words">
            {cu.hoTen} · {cu.lyDo}
          </p>
          {cu.yKien && (
            <p className="whitespace-pre-wrap break-words font-medium">
              Phản hồi của chủ trì: {cu.yKien}
            </p>
          )}
          {!moi && cu.tep && (
            <TepHoSo
              duongDan={url + '/xu-ly/tep/' + cu.maMoc}
              token={token}
              ten={cu.tep.tenTep}
              dinhDang={cu.tep.tenTep.split('.').at(-1).toLowerCase()}
              tomTat={<span>{cu.tep.tenTep}</span>}
            />
          )}
        </div>
      )}
      {choCapNhat && <p role="status">Đã duyệt. Hãy tải lại văn bản để xem phiên bản mới.</p>}
      {ds && !choCapNhat && (
        <fieldset className="min-w-0 space-y-3" key={cu?.maMoc ?? 'moi'} disabled={dangGui}>
          {['TRINH', 'SUA', 'GIAO'].includes(buoc) && (
            <BieuMauDieuChinh {...{ hl, cu, buoc, gui }} />
          )}
          {buoc === 'NHAN' && (
            <NutBam type="button" kieu="chinh" onClick={() => gui('NHAN', cu.thaoTac)}>
              Tiếp nhận yêu cầu
            </NutBam>
          )}
          {['XEM', 'HUY'].includes(buoc) && (
            <QuyetDinhChuTri {...{ cu, hl, gui }} huy={buoc === 'HUY'} />
          )}
          {!moi && (
            <p className="text-xs opacity-80">
              Văn bản giữ nguyên hiệu lực cho đến khi chủ trì phê duyệt.
            </p>
          )}
        </fieldset>
      )}
      {loi && (
        <p role="alert" className="text-sm text-rose-700">
          {loi}
        </p>
      )}
      {ds?.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer font-medium">Lịch sử xử lý ({ds.length})</summary>
          <ol className="mt-2 space-y-3">
            {[...ds].reverse().map((m) => (
              <li key={m.maMoc} className="border-s-2 ps-3">
                <strong>
                  {ten[m.thaoTac]} · Bản {m.phienBan} · {nhan[m.trangThai]}
                </strong>
                <p>
                  {m.hoTen} · {new Date(m.thoiDiem).toLocaleString('vi-VN')}
                </p>
                <p className="break-words">{m.yKien || m.lyDo}</p>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  )
}
