import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('MediDash render error', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-muted">Something went wrong</p>
        <h1 className="mt-2 text-2xl font-black text-navy">This screen failed to load</h1>
        <p className="mt-2 max-w-sm text-sm text-muted">{this.state.error.message}</p>
        <button
          type="button"
          className="mt-5 rounded-full bg-teal px-5 py-2 text-sm font-bold text-white"
          onClick={() => {
            this.setState({ error: null })
            window.location.assign('/')
          }}
        >
          Back home
        </button>
      </div>
    )
  }
}
