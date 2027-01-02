const truongChung = [
  ['chuQuan', 'Cơ quan chủ quản'],
  ['coQuan', 'Cơ quan ban hành'],
  ['soKyHieu', 'Số và ký hiệu (không nhập chữ “Số”)', 80],
  ['nguoiKy', 'Họ tên người ký'],
]

export function TuyChinhBanSao({ ketLuan, mau, onChange }) {
  const rieng = ketLuan
    ? [
        ['diaDanh', 'Địa danh'],
        ['chucDanh', 'Chức danh và thẩm quyền ký'],
        ['noiNhan', 'Nơi nhận', 1000],
      ]
    : [['thuKy', 'Họ tên thư ký']]
  return (
    <details className="border-b border-slate-200 bg-white px-4 py-3 text-sm phong-toi:bg-phong-mat">
      <summary className="cursor-pointer font-semibold">Thể thức bản sao A4</summary>
      <p className="my-2 text-xs">
        Chỉ dùng cho bản xem trước và tệp tải xuống lần này. Không thay đổi hồ sơ gốc.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {[...truongChung, ...rieng].map(([ma, ten, gioiHan]) => {
          const O = ma === 'noiNhan' ? 'textarea' : 'input'
          return (
            <label key={ma}>
              {ten}
              <O
                maxLength={gioiHan || 200}
                value={mau[ma] || ''}
                className="mt-1 block w-full rounded-md border border-slate-300 p-2 phong-toi:truong-phong-hop"
                onChange={(e) => onChange({ ...mau, [ma]: e.target.value })}
              />
            </label>
          )
        })}
      </div>
    </details>
  )
}

export function DauVanBan({ mau, ketLuan, ngay, dau }) {
  return (
    <header className="grid grid-cols-[37%_63%] text-center leading-tight">
      <div className="relative">
        <p className="text-[0.923em] uppercase">{mau.chuQuan || 'Tên cơ quan chủ quản'}</p>
        <b className="text-[0.923em] uppercase">{mau.coQuan || 'Tên cơ quan, đơn vị'}</b>
        <div className="mx-auto my-1 w-2/5 border-b border-current" />
        <p>Số: {mau.soKyHieu || (ketLuan ? '…/TB-…' : '…/BB-…')}</p>
        {dau && <span className="text-xs text-red-700">Vị trí dấu treo</span>}
      </div>
      <div>
        <b className="block text-[0.923em]">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b>
        <b className="inline-block border-b border-current pb-1">Độc lập - Tự do - Hạnh phúc</b>
        {ketLuan && (
          <p className="mt-2 italic">
            {mau.diaDanh || '…'}, {ngay || 'ngày … tháng … năm …'}
          </p>
        )}
      </div>
    </header>
  )
}

function NguoiKy({ chucDanh, ten, dau }) {
  return (
    <div className="relative text-center">
      <b className="uppercase">{chucDanh}</b>
      <p className="text-[0.923em] italic">(Ký, ghi rõ họ tên)</p>
      <div className="h-[3em]">{dau && <span className="text-xs text-red-700">Vị trí dấu</span>}</div>
      <b>{ten || '…'}</b>
    </div>
  )
}

export function CuoiVanBan({ mau, ketLuan, dau }) {
  return (
    <footer className="mt-8 grid break-inside-avoid grid-cols-2">
      {ketLuan ? (
        <div>
          <b className="italic">Nơi nhận:</b>
          <p className="whitespace-pre-wrap">{mau.noiNhan || '- Như trên;\n- Lưu: VT, …'}</p>
        </div>
      ) : (
        <NguoiKy chucDanh="Thư ký" ten={mau.thuKy} />
      )}
      <NguoiKy
        chucDanh={ketLuan ? mau.chucDanh || 'Chức danh người ký' : 'Chủ trì'}
        ten={mau.nguoiKy}
        dau={dau}
      />
    </footer>
  )
}
