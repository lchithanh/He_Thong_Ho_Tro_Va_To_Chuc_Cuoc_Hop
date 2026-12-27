import { LOP_CHU_PHU, LOP_NOI } from '../../components/giaoDienPhongHop.js'

function TongHopBauChon({ ketQua }) {
  if (!ketQua.cacVong?.length) return null
  const dung = ketQua.cacVong.some((v) => v.trangThai === 'DA_HUY')
  return (
    <section className={LOP_NOI + ' space-y-2'} aria-label="Kết quả tổng hợp cuộc bầu">
      <h5 className="font-semibold">Kết quả tổng hợp</h5>
      {ketQua.loi ? (
        <p role="alert" className="text-rose-800">
          Chưa xác minh được kết quả: {ketQua.loi}
        </p>
      ) : ketQua.daHoanTat ? (
        <div>
          <p className="font-semibold">Kết quả chung cuộc</p>
          <ul className="list-disc pl-5">
            {ketQua.ketQuaCuoi.map((u) => (
              <li key={u.ungVienId}>{u.hoTen}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className={LOP_CHU_PHU}>
          {dung
            ? 'Cuộc bầu đã dừng, không có kết quả chung cuộc.'
            : 'Cuộc bầu chưa hoàn tất; chưa công bố kết quả chung cuộc.'}
        </p>
      )}
      {!ketQua.loi &&
        ketQua.cacVong
          .filter((v) => v.trangThai === 'DA_CHOT')
          .map((v) => (
            <div key={v.vongGocId}>
              <p className="font-medium">
                Vòng {v.soVong} · Đã chốt{v.luotIds.length > 1 ? ' sau phân định' : ''}
              </p>
              <p>{v.nguoiDuocChon.map((u) => u.hoTen).join(', ')}</p>
            </div>
          ))}
    </section>
  )
}

export { TongHopBauChon }
