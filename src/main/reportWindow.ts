import { BrowserWindow, ipcMain } from 'electron'
import type { ErrorReport, PendingReport } from '../common/types'
import { handle, reportError, sendErrorReport } from './errorReporting'

declare const REPORT_WINDOW_WEBPACK_ENTRY: string
declare const REPORT_WINDOW_PRELOAD_WEBPACK_ENTRY: string

const pendingReports = new Map<number, PendingReport>()

export function openReportWindow(report: PendingReport, parent: BrowserWindow | null = null): Promise<void> {
  const win = new BrowserWindow({
    width: 560,
    height: 600,
    parent: parent ?? undefined,
    modal: parent !== null,
    webPreferences: {
      preload: REPORT_WINDOW_PRELOAD_WEBPACK_ENTRY,
    },
  })
  const id = win.webContents.id
  pendingReports.set(id, report)
  return new Promise((resolve) => {
    win.on('closed', () => {
      pendingReports.delete(id)
      resolve()
    })
    win.loadURL(REPORT_WINDOW_WEBPACK_ENTRY).catch((error) => reportError('Failed to load the report window', error))
  })
}

export function openFeedbackWindow(parent: BrowserWindow | null = null): Promise<void> {
  return openReportWindow({ source: 'Feedback', error: null }, parent)
}

export function initializeReportWindow(): void {
  handle('get-error-report', (event) => pendingReports.get(event.sender.id) ?? null)
  handle('open-error-report', (event, report: PendingReport) => openReportWindow(report, BrowserWindow.fromWebContents(event.sender)))
  handle('open-feedback', (event) => openFeedbackWindow(BrowserWindow.fromWebContents(event.sender)))
  ipcMain.handle('send-error-report', (_event, report: ErrorReport) => sendErrorReport(report))
}
