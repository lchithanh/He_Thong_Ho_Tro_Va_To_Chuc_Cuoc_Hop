import { useId } from 'react'

function Truong({ ten, nhan, muc, rong, nhieuDong, macDinh = '', ...props }) {
  const giaTri = muc[ten] ?? macDinh
  return (
    <label className={`adm-field ${rong ? 'adm-field-wide' : ''}`}>
      {nhan}
      {nhieuDong ? (
        <textarea className="adm-input" name={ten} defaultValue={giaTri} rows={3} {...props} />
      ) : (
        <input className="adm-input" name={ten} defaultValue={giaTri} {...props} />
      )}
    </label>
  )
}

function LuaChon({ ten, nhan, giaTri, tuyChon, trong, ...props }) {
  const id = useId()
  return (
    <label className="adm-field" htmlFor={id}>
      {nhan}
      <select id={id} className="adm-input" name={ten} defaultValue={giaTri ?? ''} {...props}>
        {trong && <option value="">{trong}</option>}
        {tuyChon.map(([ma, nhanLuaChon]) => (
          <option key={ma} value={ma}>
            {nhanLuaChon}
          </option>
        ))}
      </select>
    </label>
  )
}

export { Truong, LuaChon }
