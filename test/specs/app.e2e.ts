import { $, browser, expect } from '@wdio/globals'

describe('App', () => {
    it('shows the welcome page', async () => {
        await expect(browser).toHaveTitle('ElectronTemplate')
        await expect($('h1')).toHaveText('Hello from Electron renderer!')
    })

    it('reports the app name from the main process', async () => {
        const name = await browser.electron.execute((electron) => electron.app.getName())
        expect(name).toBe('electron-template')
    })

    it('greets the name entered', async () => {
        await $('[data-testid="name"]').setValue('Ada')
        await $('button=Say hello').click()
        await expect($('[data-testid="greeting"]')).toHaveText('Hello, Ada.')

        await $('[data-testid="excited"]').click()
        await $('button=Say hello').click()
        await expect($('[data-testid="greeting"]')).toHaveText('Hello, Ada!')
    })
})
