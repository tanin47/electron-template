import * as Sentry from '@sentry/electron/renderer'
import { mount } from 'svelte'
import Index from './index.svelte'

Sentry.init()

mount(Index, { target: document.getElementById('app')! })
