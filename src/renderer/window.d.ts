import type { ElectronTemplateApi } from '../preload'

declare global {
  interface Window {
    electrontemplate: ElectronTemplateApi
  }
}
