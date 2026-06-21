import { Component, type ErrorInfo, type ReactNode } from 'react'

interface AppErrorBoundaryProps {
  children: ReactNode
}

interface AppErrorBoundaryState {
  hasError: boolean
}

export default class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[AppErrorBoundary] render failed', error, errorInfo)
  }

  private handleRetry = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-error-boundary">
          <section className="card app-error-boundary-card">
            <h2>잠시 문제가 생겼어요</h2>
            <p className="muted">화면을 다시 불러올게요. 잠시만 기다려 주세요.</p>
            <button className="btn primary" type="button" onClick={this.handleRetry}>
              다시 시도하기
            </button>
          </section>
        </div>
      )
    }

    return this.props.children
  }
}
