export default function TienDoBoPhieu({ nhan, daChon, tong, mau = 'xanh' }) {
  const du = tong > 0 && daChon === tong
  return (
    <div className="space-y-1.5">
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold"
      >
        <span>{nhan}</span>
        <span
          className={`rounded-full px-2 py-0.5 tabular-nums ${
            du ? 'bg-emerald-100 text-emerald-900' : 'bg-blue-100 text-blue-900'
          }`}
        >
          {daChon}
          {tong > 0 ? `/${tong}` : ''}
        </span>
      </div>
      {tong > 0 && (
        <progress
          aria-label={nhan}
          max={tong}
          value={daChon}
          className={`block h-2.5 w-full ${du || mau === 'luc' ? 'accent-emerald-700' : 'accent-blue-700'}`}
        />
      )}
    </div>
  )
}
