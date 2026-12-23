import * as Sentry from '@sentry/electron/renderer'
import { mount } from 'svelte'
import ReportWindow from './ReportWindow.svelte'

Sentry.init()

mount(ReportWindow, { target: document.getElementById('app')! })
