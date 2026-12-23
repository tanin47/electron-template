import { $, browser, expect } from '@wdio/globals'

const startupError = { source: 'Failed to start the renderer', message: 'boom', error: 'Error: boom\n    at start (app:///index.js:1:1)' }

describe('Startup error', () => {
    afterEach(async () => {
        await browser.electron.restoreAllMocks()
        await browser.switchWindow('ElectronTemplate')
    })

    it('shows an error from the renderer on the window', async () => {
        const showMessageBox = await browser.electron.mock('dialog', 'showMessageBox')
        await showMessageBox.mockResolvedValue({ response: 0, checkboxChecked: false })

        await browser.execute((startupError) => window.electrontemplate.showStartupError(startupError), startupError)

        await showMessageBox.update()
        expect(showMessageBox.mock.calls.length).toBe(1)
        expect(showMessageBox.mock.calls[0].at(-1)).toEqual({
            type: 'error',
            message: 'The app failed to start',
            detail: 'boom',
            buttons: ['OK', 'Report…'],
            defaultId: 0,
            cancelId: 0,
        })
    })

    it('opens the report window with the full error', async () => {
        const showMessageBox = await browser.electron.mock('dialog', 'showMessageBox')
        await showMessageBox.mockResolvedValue({ response: 1, checkboxChecked: false })

        await browser.execute((startupError) => { void window.electrontemplate.showStartupError(startupError) }, startupError)

        await browser.switchWindow('Report this error')
        await expect($('[data-testid="report-error"]')).toHaveValue(startupError.error)
        await $('button=Cancel').click()
    })
})
