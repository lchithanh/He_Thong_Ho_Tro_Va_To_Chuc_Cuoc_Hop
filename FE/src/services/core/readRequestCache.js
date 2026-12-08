// Share only small authenticated list GETs used by both the sidebar and pages.
// No guest codes, document downloads, mutations, or permission-sensitive detail
// responses are retained. Cache is in-memory and scoped to request headers.
const READ_PATHS = new Set([
  '/api/cuoc-hop/de-xuat',
  '/api/quy-trinh-ke-hoach/cua-toi/cho-duyet',
  '/api/quy-trinh-ke-hoach/thu-ky-lanh-dao/ho-so',
  '/api/bien-ban/cho-toi-duyet',
  '/api/bien-ban/cho-toi-phat-hanh',
  '/api/cuoc-hop/ket-luan/cho-toi-phat-hanh',
  '/api/cuoc-hop/thanh-vien/loi-moi',
  '/api/lich-hop/doi-lich/cua-toi',
  '/api/lich-hop/doi-lich/can-xu-ly',
  '/api/cuoc-hop/bieu-quyet/cua-toi',
  '/api/bau-chon/can-bo-phieu',
])
const TTL = 750
const entries = new Map()

export function clearReadCache() {
  entries.clear()
}

function abortError(signal) {
  return signal?.reason ?? new DOMException('Request aborted', 'AbortError')
}

export function fetchRead(url, options, token) {
  const { signal, headers, method = 'GET', ...extra } = options
  if (!token || method.toUpperCase() !== 'GET' || !READ_PATHS.has(url) || Object.keys(extra).length) {
    return fetch(url, options)
  }
  if (signal?.aborted) return Promise.reject(abortError(signal))
  const key = JSON.stringify([url, [...headers.entries()]])
  let entry = entries.get(key)
  if (!entry || entry.controller.signal.aborted || (entry.expires && entry.expires <= Date.now())) {
    const controller = new AbortController()
    entry = { controller, consumers: 0, settled: false, expires: 0 }
    const current = entry
    const remove = () => { if (entries.get(key) === current) entries.delete(key) }
    entry.promise = fetch(url, { ...options, signal: controller.signal }).then(response => {
      current.settled = true
      if (response.ok) {
        current.expires = Date.now() + TTL
        const timer = setTimeout(remove, TTL)
        timer.unref?.()
      } else remove()
      return response
    }, error => { current.settled = true; remove(); throw error })
    entries.set(key, entry)
  }
  const current = entry
  current.consumers++
  return new Promise((resolve, reject) => {
    let done = false
    function release() {
      if (done) return false
      done = true
      signal?.removeEventListener('abort', abort)
      current.consumers--
      // StrictMode or another component may subscribe in the same turn.
      queueMicrotask(() => {
        if (!current.settled && current.consumers === 0) {
          if (entries.get(key) === current) entries.delete(key)
          current.controller.abort()
        }
      })
      return true
    }
    function abort() { if (release()) reject(abortError(signal)) }
    signal?.addEventListener('abort', abort, { once: true })
    current.promise.then(response => {
      if (!release()) return
      try { resolve(response.clone()) } catch (error) { reject(error) }
    }, error => { if (release()) reject(error) })
  })
}
