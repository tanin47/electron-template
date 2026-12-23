import * as Sentry from '@sentry/electron/renderer'
import { mount } from 'svelte'
import ReportWindow from './ReportWindow.svelte'
import { trackCrashes } from './tracking'

Sentry.init()
trackCrashes()

mount(ReportWindow, { target: document.getElementById('app')! })
