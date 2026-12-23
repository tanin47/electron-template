import '@sentry/electron/preload'
import { contextBridge, ipcRenderer } from 'electron'
import type { TrackingProps } from './common/tracking'
import type { ErrorReport, PendingReport, StartupError } from './common/types'

const api = {
  track: (eventName: string, props?: TrackingProps): void => ipcRenderer.send('track', eventName, props),
  showStartupError: (startupError: StartupError): Promise<void> => ipcRenderer.invoke('show-startup-error', startupError),
  openErrorReport: (report: PendingReport): Promise<void> => ipcRenderer.invoke('open-error-report', report),
  openFeedback: (): Promise<void> => ipcRenderer.invoke('open-feedback'),
  getErrorReport: (): Promise<PendingReport | null> => ipcRenderer.invoke('get-error-report'),
  sendErrorReport: (report: ErrorReport): Promise<void> => ipcRenderer.invoke('send-error-report', report),
}

export type ElectronTemplateApi = typeof api

contextBridge.exposeInMainWorld('electrontemplate', api)
