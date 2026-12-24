export default function KhungDeXuatLich({
  vungDeXuat,
  setMoForm,
  setKhungGio,
  loiDeXuat,
  deXuat,
  LOP_TRUONG,
  cuocHop,
  cuocHopId,
  setCuocHopId,
  FormDeXuatLich,
  khungGio,
  token,
  ngayChon,
  capNhatLich,
  setNgayChon,
}) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex justify-between gap-2">
        <h3 ref={vungDeXuat} tabIndex={-1} className="scroll-mt-24 font-semibold">
          Đề xuất lịch họp
        </h3>
        <button
          type="button"
          onClick={() => {
            setMoForm(false)
            setKhungGio(null)
          }}
          className="text-sm font-semibold"
        >
          Đóng
        </button>
      </div>
      {loiDeXuat && (
        <p role="alert" className="text-sm text-red-800">
          {loiDeXuat}
        </p>
      )}
      {!deXuat && !loiDeXuat && (
        <p role="status" className="text-sm">
          Đang tải cuộc họp…
        </p>
      )}
      {deXuat?.length === 0 && <p className="text-sm">Chưa có cuộc họp ở bước tổ chức.</p>}
      {!!deXuat?.length && (
        <label className="block text-sm font-semibold">
          Cuộc họp
          <select
            className={LOP_TRUONG}
            value={cuocHop ? cuocHopId : ''}
            onChange={(event) => setCuocHopId(event.target.value)}
          >
            <option value="">Chọn cuộc họp</option>
            {deXuat.map((muc) => (
              <option key={muc.cuocHopId} value={muc.cuocHopId}>
                {muc.tieuDe}
              </option>
            ))}
          </select>
        </label>
      )}
      {cuocHop && (
        <FormDeXuatLich
          key={cuocHop.cuocHopId + '/' + (khungGio?.batDau ?? '') + '/' + (khungGio?.ketThuc ?? '')}
          {...cuocHop}
          token={token}
          ngayChon={ngayChon}
          khungGio={khungGio}
          onDaTao={(lich) => {
            capNhatLich(lich)
            setNgayChon(new Date(lich.thoiGianBatDau))
          }}
        />
      )}
    </section>
  )
}
