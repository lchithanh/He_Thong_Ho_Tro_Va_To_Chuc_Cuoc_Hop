import { Component } from 'react'
import Button from './Button.jsx'
import Feedback from './Feedback.jsx'

export default class PageErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return <section className="space-y-3 p-4">
      <Feedback variant="danger">Không thể hiển thị trang này. Bạn có thể tải lại hoặc quay về tổng quan.</Feedback>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => window.location.reload()}>Tải lại trang</Button>
        <Button variant="secondary" onClick={() => window.location.assign('/tong-quan')}>Về tổng quan</Button>
      </div>
    </section>
  }
}
