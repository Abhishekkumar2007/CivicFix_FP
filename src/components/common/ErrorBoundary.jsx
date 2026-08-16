import React from 'react'
import { AlertOctagon } from 'lucide-react'
import Button from '../ui/Button'

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false } }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error, info) { console.error('CivicFix error boundary caught:', error, info) }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950">
            <AlertOctagon className="h-7 w-7 text-red-500" />
          </div>
          <h1 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">Something went wrong</h1>
          <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            An unexpected error occurred while rendering this page. Try reloading — your data is safely stored locally.
          </p>
          <Button className="mt-6" onClick={() => window.location.assign('/')}>Return Home</Button>
        </div>
      )
    }
    return this.props.children
  }
}
