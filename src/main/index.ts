import { app, BrowserWindow } from 'electron'
import { initializeErrorReporting } from './errorReporting'
import { initializeMenu } from './menu'
import { initializeReportWindow } from './reportWindow'
import { failStartup, initializeStartupErrors } from './startupError'
import { initializeTracking, track, trackCrashes } from './tracking'

declare const MAIN_WINDOW_WEBPACK_ENTRY: string
declare const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY: string

initializeErrorReporting()
initializeTracking()
trackCrashes()

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
    },
  })

  win.webContents.on('preload-error', (_event, _preloadPath, error) => failStartup('Failed to run the preload script', error, win))
  win.loadURL(MAIN_WINDOW_WEBPACK_ENTRY).catch((error) => failStartup('Failed to load the window', error, win))
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.whenReady().then(() => {
  initializeReportWindow()
  initializeStartupErrors()
  initializeMenu()
  createWindow()
  track('app_started')

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
}).catch((error) => failStartup('Failed to start the app', error).finally(() => app.quit()))
