import '@sentry/electron/preload'
import { contextBridge } from 'electron'

contextBridge.exposeInMainWorld('electrontemplate', {})
