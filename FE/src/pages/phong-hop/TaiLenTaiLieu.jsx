import TepHoSo from '../../components/TepHoSo.jsx'

export default function TaiLenTaiLieu({
  taiLen,
  dangTaiLen,
  setDangKeoTep,
  thaTep,
  dangKeoTep,
  oChonTep,
  chonTep,
  LOP_CHUA_CHON,
  LOP_PHU,
  tepDaChon,
  setTepDaChon,
  ghiChu,
  setGhiChu,
  LOP_O_NHAP,
}) {
  return (
    <form onSubmit={taiLen} className="space-y-3">
      <div
        onDragOver={(event) => {
          event.preventDefault()
          if (!dangTaiLen && Array.from(event.dataTransfer.types).includes('Files'))
            setDangKeoTep(true)
        }}
        onDragLeave={(event) => {
          if (
            !(event.relatedTarget instanceof Node) ||
            !event.currentTarget.contains(event.relatedTarget)
          )
            setDangKeoTep(false)
        }}
        onDrop={thaTep}
        className={`flex flex-wrap items-center justify-center gap-2 rounded-xl border border-dashed p-4 ${
          dangKeoTep
            ? 'border-blue-600 bg-blue-50 phong-toi:border-phong-focus phong-toi:bg-phong-nhan-xanh'
            : 'border-slate-400 phong-toi:border-phong-vien'
        }`}
      >
        <input
          ref={oChonTep}
          type="file"
          name="file"
          hidden
          disabled={dangTaiLen}
          accept=".pdf,.doc,.docx,.xls,.xlsx"
          onChange={(event) => {
            chonTep(event.currentTarget.files[0])
            event.currentTarget.value = ''
          }}
        />
        <button
          type="button"
          disabled={dangTaiLen}
          onClick={() => oChonTep.current?.click()}
          className={`rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-60 ${LOP_CHUA_CHON}`}
        >
          Chọn tệp từ máy
        </button>
        <p className={LOP_PHU}>hoặc kéo thả một tệp vào khung này</p>
        {tepDaChon && (
          <div className="flex w-full flex-wrap items-center justify-center gap-2">
            <div className="min-w-0 flex-1">
              <TepHoSo
                key={tepDaChon.name + tepDaChon.lastModified}
                file={tepDaChon}
                ten={tepDaChon.name}
                tomTat={
                  <p className="min-w-0 wrap-anywhere text-sm font-semibold">{tepDaChon.name}</p>
                }
              />
            </div>
            <button
              type="button"
              disabled={dangTaiLen}
              className="text-sm underline disabled:opacity-60"
              onClick={() => setTepDaChon(null)}
            >
              Bỏ tệp đã chọn
            </button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          name="ghiChu"
          aria-label="Ghi chú tài liệu"
          placeholder="Ghi chú cho tài liệu (tùy chọn)"
          maxLength={500}
          value={ghiChu}
          onChange={(event) => setGhiChu(event.target.value)}
          disabled={dangTaiLen}
          className={`${LOP_O_NHAP} min-w-0 flex-1 basis-56`}
        />
        <button
          type="submit"
          disabled={dangTaiLen || !tepDaChon}
          className="rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 phong-toi:bg-phong-nut"
        >
          {dangTaiLen ? 'Đang tải lên…' : 'Tải lên và chia sẻ'}
        </button>
      </div>
    </form>
  )
}
