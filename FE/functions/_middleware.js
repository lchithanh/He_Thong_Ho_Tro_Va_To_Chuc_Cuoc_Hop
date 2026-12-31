export async function onRequest(context) {
  const request = context.request
  const url = new URL(request.url)

  // Chuyển tiếp API và WebSocket đến Backend
  if (url.pathname.startsWith('/api/') || url.pathname === '/ws') {
    const dich = new URL(context.env.BACKEND_URL)

    dich.pathname = url.pathname
    dich.search = url.search

    return fetch(new Request(dich.toString(), request), {
      redirect: 'manual'
    })
  }

  // Các đường dẫn khác hiển thị giao diện React
  return context.next()
}