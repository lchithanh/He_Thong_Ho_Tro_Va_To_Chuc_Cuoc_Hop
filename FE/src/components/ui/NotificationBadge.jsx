export default function NotificationBadge({ count = 0, className = '' }) {
  if (!(count > 0)) return null
  return <span aria-hidden="true" className={`inline-flex items-center justify-center rounded-full bg-red-600 px-1.5 font-semibold tabular-nums text-white ${className}`}>{count > 99 ? '99+' : count}</span>
}
