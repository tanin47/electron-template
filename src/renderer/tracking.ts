import { errorDetails } from '../common/errorDetails'
import type { TrackingProps } from '../common/tracking'

export function track(eventName: string, props?: TrackingProps): void {
  window.electrontemplate.track(eventName, props)
}

export function trackCrashes(): void {
  window.addEventListener('error', (event) => track('crash', { process: 'renderer', kind: 'uncaught_exception', ...errorDetails(event.error) }))
  window.addEventListener('unhandledrejection', (event) => track('crash', { process: 'renderer', kind: 'unhandled_rejection', ...errorDetails(event.reason) }))
}
