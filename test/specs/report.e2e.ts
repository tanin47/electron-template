import { $, browser, expect } from '@wdio/globals'
import { Key } from 'webdriverio'

const report = { source: 'Test', error: 'Error: boom\n    at test (app:///index.js:1:1)' }

async function openReport(): Promise<void> {
    await browser.switchWindow('ElectronTemplate')
    await browser.execute((report) => { void window.electrontemplate.openErrorReport(report) }, report)
    await browser.switchWindow('Report this error')
}

describe('Report', () => {
    afterEach(async () => {
        await browser.switchWindow('ElectronTemplate')
    })

    it('sends a report with an email and a message and remembers the email', async () => {
        await openReport()
        await expect($('[data-testid="report-error"]')).toHaveValue(report.error)
        await $('[data-testid="report-email"]').setValue('someone@example.com')
        await $('[data-testid="report-message"]').setValue('It broke')
        await $('button=Send').click()
        await expect($('[data-testid="report-sent"]')).toHaveText(expect.stringContaining('someone@example.com'))
        await $('button=Close').click()

        await openReport()
        await expect($('[data-testid="report-email"]')).toHaveValue('someone@example.com')
        await expect($('[data-testid="report-message"]')).toHaveValue('')
        await $('button=Cancel').click()
    })

    it('sends a report without an email and forgets the email', async () => {
        await openReport()
        await $('[data-testid="report-email"]').click()
        await browser.keys([process.platform === 'darwin' ? Key.Command : Key.Ctrl, 'a'])
        await browser.keys(Key.Backspace)
        await $('button=Send').click()
        await expect($('[data-testid="report-sent"]')).toHaveText('Thanks! The report was sent.')
        await $('button=Close').click()

        await openReport()
        await expect($('[data-testid="report-email"]')).toHaveValue('')
        await $('button=Cancel').click()
    })

    it('sends feedback from the Help menu, which needs a message', async () => {
        await browser.electron.execute((electron) => electron.Menu.getApplicationMenu()!.getMenuItemById('send-feedback')!.click())
        await browser.switchWindow('Send feedback')
        await expect($('h3')).toHaveText('Send feedback')
        await expect($('[data-testid="report-error"]')).not.toBeExisting()
        await $('button=Send').click()
        await expect($('[data-testid="report-sent"]')).not.toBeExisting()
        await $('[data-testid="report-message"]').setValue('I love it')
        await $('button=Send').click()
        await expect($('[data-testid="report-sent"]')).toHaveText('Thanks! Your feedback was sent.')
        await $('button=Close').click()
    })
})
