import { Component } from 'react'

// Không để lỗi render làm mất toàn bộ màn hình. Giữ phiên đăng nhập và URL.
export default class KhungLoiGiaoDien extends Component {
  state = { loi: false }
  static getDerivedStateFromError() {
    return { loi: true }
  }
  componentDidCatch(error, info) {
    console.error('eMeeting: lỗi giao diện', error, info.componentStack)
  }
  componentDidUpdate(prev) {
    if (this.state.loi && prev.resetKey !== this.props.resetKey) this.setState({ loi: false })
  }
  render() {
    if (!this.state.loi) return this.props.children
    return (
      <main
        className="mx-auto mt-12 max-w-xl rounded-xl border border-slate-200 bg-white p-6 text-slate-900"
        role="alert"
      >
        <h1 className="text-xl font-bold">Không thể hiển thị màn hình này</h1>
        <p className="mt-2 text-sm">
          Phiên làm việc chưa bị đăng xuất. Hãy thử tải lại hoặc quay về tổng quan.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            className="rounded-lg bg-blue-800 px-4 py-2 text-white"
            type="button"
            onClick={() => {
              this.setState({ loi: false })
              window.location.reload()
            }}
          >
            Tải lại trang
          </button>
          <button
            className="rounded-lg border px-4 py-2"
            type="button"
            onClick={() => {
              if (this.props.onQuayLai) {
                this.props.onQuayLai()
                this.setState({ loi: false })
              } else {
                window.location.hash = ''
                window.location.reload()
              }
            }}
          >
            Quay lại
          </button>
        </div>
      </main>
    )
  }
}
