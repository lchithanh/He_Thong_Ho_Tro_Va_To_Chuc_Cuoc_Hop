export default function PageLoading() {
  return <section role="status" aria-label="Đang tải trang" className="space-y-4 rounded-card border border-app-border bg-app-surface p-5">
    <p className="text-sm text-app-muted">Đang tải trang…</p>
    {[1,2,3].map(id => <div key={id} className="h-12 animate-pulse rounded-lg bg-app-bg motion-reduce:animate-none" />)}
  </section>
}
