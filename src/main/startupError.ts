import { BrowserWindow, dialog } from 'electron'
import { errorMessage, errorText } from '../common/errors'
import type { StartupError } from '../common/types'
import { handle, reportError } from './errorReporting'
import { openReportWindow } from './reportWindow'

const REPORT_BUTTON = 1

export async function showStartupError({ source, message, error }: StartupError, window: BrowserWindow | null = null): Promise<void> {
  try {
    const options = { type: 'error' as const, message: 'The app failed to start', detail: message, buttons: ['OK', 'Report…'], defaultId: 0, cancelId: 0 }
    const parent = window === null || window.isDestroyed() ? null : window
    const { response } = parent === null ? await dialog.showMessageBox(options) : await dialog.showMessageBox(parent, options)
    if (response === REPORT_BUTTON) await openReportWindow({ source, error }, parent)
  } catch (dialogError) {
    reportError('Failed to show the startup error', dialogError)
  }
}

export function failStartup(source: string, error: unknown, window: BrowserWindow | null = null): Promise<void> {
  reportError(source, error)
  return showStartupError({ source, message: errorMessage(error), error: errorText(error) }, window)
}

export function initializeStartupErrors(): void {
  handle('show-startup-error', (event, startupError: StartupError) => showStartupError(startupError, BrowserWindow.fromWebContents(event.sender)))
}
