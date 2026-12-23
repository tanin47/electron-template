import * as Sentry from '@sentry/electron/renderer'
import { mount } from 'svelte'
import { errorMessage, errorText } from '../common/errors'
import { reportError } from './errorReporting'
import Index from './index.svelte'
import { trackCrashes } from './tracking'

Sentry.init()
trackCrashes()

try {
  mount(Index, { target: document.getElementById('app')! })
} catch (error) {
  const source = 'Failed to start the renderer'
  reportError(source, error)
  window.electrontemplate.showStartupError({ source, message: errorMessage(error), error: errorText(error) })
}
