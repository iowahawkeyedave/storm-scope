import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallbackTitle?: string
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error('React component render error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <section
          className="m-4 lg:col-start-2 lg:row-start-1 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950 p-4 text-sm text-red-900 dark:text-red-100"
          role="alert"
          aria-live="assertive"
        >
          <h2 className="text-base font-semibold">{this.props.fallbackTitle ?? 'Something went wrong.'}</h2>
          <p className="mt-1">Please refresh the page and try again.</p>
        </section>
      )
    }

    return this.props.children
  }
}
