function DanhSachChon({ danhSach, gioiHan, daChon, setDaChon, theUngVien = false }) {
  return (
    <ul
      className={
        theUngVien
          ? 'grid gap-2 sm:grid-cols-2'
          : 'grid max-h-64 gap-1 overflow-auto rounded-lg border border-slate-200 p-2 phong-toi:border-phong-vien sm:grid-cols-2'
      }
    >
      {danhSach.map(({ nguoiDungId, hoTen }) => (
        <li key={nguoiDungId}>
          <label
            className={`flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 has-checked:border-blue-500
            has-checked:bg-blue-50 has-disabled:cursor-default has-disabled:opacity-60 phong-toi:border-phong-vien
            phong-toi:has-checked:border-phong-focus phong-toi:has-checked:bg-phong-nhan-xanh ${theUngVien ? 'min-h-16 p-3' : 'min-h-10 p-2'}`}
          >
            <input
              type="checkbox"
              checked={daChon.includes(nguoiDungId)}
              className="mt-0.5 shrink-0 accent-blue-700 phong-toi:accent-phong-focus"
              disabled={daChon.length === gioiHan && !daChon.includes(nguoiDungId)}
              onChange={(event) =>
                setDaChon(
                  event.target.checked
                    ? [...daChon, nguoiDungId]
                    : daChon.filter((id) => id !== nguoiDungId),
                )
              }
            />
            {theUngVien && (
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-100 font-bold text-blue-900"
              >
                {hoTen?.trim().split(/\s+/).at(-1)?.[0]?.toLocaleUpperCase('vi') || '?'}
              </span>
            )}
            <span className={`min-w-0 wrap-anywhere ${theUngVien ? 'font-semibold' : ''}`}>
              {hoTen}
            </span>
          </label>
        </li>
      ))}
    </ul>
  )
}

export { DanhSachChon }
