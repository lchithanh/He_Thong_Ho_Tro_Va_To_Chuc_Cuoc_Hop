import { useEffect, useState } from 'react'
import { layTienDoPhanPhoi } from '../../api/phanPhoiHoSoApi.js'
import { viecCuaToi } from '../sau-hop/tienDoHoSo.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'

export default function ViecVanBan({ token, onMoMuc, onSoanVanBan }) {
  const [ds, setDs] = useState([])
  const [loi, setLoi] = useState('')
  const phien = useDongBoDuLieu()
  useEffect(() => {
    if (!token) return
    const c = new AbortController()
    layTienDoPhanPhoi(token, c.signal).then((hoSo) => {
      if (c.signal.aborted) return
      const viec = []
      for (const hop of hoSo) {
        for (const muc of viecCuaToi(hop)) viec.push({ ...muc, id: hop.id, ten: hop.tieuDe })
      }
      setDs(viec)
      setLoi('')
    }).catch((e) => { if (!c.signal.aborted) setLoi(e.message) })
    return () => c.abort()
  }, [token, phien])
  if (loi) return <p className="p-3 text-sm">{loi}</p>
  if (!ds.length) return null
  return (
    <ul className="max-h-72 divide-y overflow-y-auto border-b px-4">
      {ds.map((v) => (
        <li key={v.id + v.loai} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
          <div className="min-w-0 flex-1"><strong>{v.noiDung}</strong><p className="truncate text-slate-600">{v.ten}</p></div>
          <button type="button" className="font-semibold text-teal-800"
            onClick={() => v.dich === 'soan' ? onSoanVanBan(v.id, v.loai)
              : onMoMuc('ho-so-sau-hop', false, v.dich, { dich: v.id })}>{v.nut} →</button>
        </li>
      ))}
    </ul>
  )
}
