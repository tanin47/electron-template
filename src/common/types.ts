export interface PendingReport {
  source: string
  error: string | null
}

export interface ErrorReport extends PendingReport {
  email: string | null
  message: string
}

export interface StartupError {
  source: string
  message: string
  error: string
}
