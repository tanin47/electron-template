import { BrowserWindow, Menu, type MenuItemConstructorOptions } from 'electron'
import { reportError } from './errorReporting'
import { openFeedbackWindow } from './reportWindow'

export function initializeMenu(): void {
  const template: MenuItemConstructorOptions[] = [
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' } as const] : []),
    { role: 'fileMenu' },
    { role: 'editMenu' },
    { role: 'viewMenu' },
    { role: 'windowMenu' },
    {
      role: 'help',
      submenu: [
        {
          id: 'send-feedback',
          label: 'Send Feedback…',
          click: () => {
            openFeedbackWindow(BrowserWindow.getFocusedWindow()).catch((error) => reportError('Failed to open the feedback window', error))
          },
        },
      ],
    },
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}
