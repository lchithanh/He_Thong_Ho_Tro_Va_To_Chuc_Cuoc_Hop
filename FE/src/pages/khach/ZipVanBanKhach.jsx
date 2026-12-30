import TaiZipPhanPhoi from '../sau-hop/TaiZipPhanPhoi.jsx'

export default function ZipVanBanKhach({ ma, pdf }) {
  if (!ma || !Object.keys(pdf ?? {}).length) return null
  return (
    <div className="space-y-1">
      <TaiZipPhanPhoi maKhach={ma} />
      <p className="text-sm">Gồm PDF được phân phối và danh sách điểm danh Excel.</p>
    </div>
  )
}
